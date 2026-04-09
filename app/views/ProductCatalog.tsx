import { useState, useEffect } from 'react';
import { Plus, Search, X, ArrowUpDown, Package } from 'lucide-react';
import { Product } from '../models';
import { ProductDAO, generateId } from '../dao';

type SortOption = 'name-asc' | 'name-desc' | 'category-asc' | 'category-desc' | 'price-asc' | 'price-desc' | 'stock-asc' | 'stock-desc';

export function ProductCatalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('name-asc');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    category: '',
    unit: '',
    minStock: '',
    discount: '',
    imageUrl: '',
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = () => {
    const loadedProducts = ProductDAO.getAll();
    setProducts(loadedProducts);
  };

  const calculateFinalPrice = (price: number, discount: number) => {
    return price * (1 - discount / 100);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();

    if (editingProduct) {
      const updatedProducts = products.map(p =>
        p.id === editingProduct.id
          ? {
              ...p,
              ...formData,
              price: parseFloat(formData.price),
              stock: parseInt(formData.stock),
              minStock: parseInt(formData.minStock),
              discount: parseFloat(formData.discount),
              updatedAt: now,
            }
          : p
      );
      ProductDAO.save(updatedProducts);
      setProducts(updatedProducts);
    } else {
      const newProduct: Product = {
        id: generateId(),
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        category: formData.category,
        unit: formData.unit,
        minStock: parseInt(formData.minStock),
        discount: parseFloat(formData.discount),
        imageUrl: formData.imageUrl,
        createdAt: now,
        updatedAt: now,
      };
      const updatedProducts = [...products, newProduct];
      ProductDAO.save(updatedProducts);
      setProducts(updatedProducts);
    }

    resetForm();
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      stock: product.stock.toString(),
      category: product.category,
      unit: product.unit,
      minStock: product.minStock.toString(),
      discount: product.discount.toString(),
      imageUrl: product.imageUrl || '',
    });
    setIsModalOpen(true);
    setSelectedProduct(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('¿Está seguro de eliminar este producto?')) {
      const updatedProducts = products.filter(p => p.id !== id);
      ProductDAO.save(updatedProducts);
      setProducts(updatedProducts);
      setSelectedProduct(null);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      stock: '',
      category: '',
      unit: '',
      minStock: '',
      discount: '',
      imageUrl: '',
    });
    setEditingProduct(null);
    setIsModalOpen(false);
  };

  const sortProducts = (productsToSort: Product[]) => {
    const sorted = [...productsToSort];

    switch (sortBy) {
      case 'name-asc':
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      case 'name-desc':
        return sorted.sort((a, b) => b.name.localeCompare(a.name));
      case 'category-asc':
        return sorted.sort((a, b) => a.category.localeCompare(b.category));
      case 'category-desc':
        return sorted.sort((a, b) => b.category.localeCompare(a.category));
      case 'price-asc':
        return sorted.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return sorted.sort((a, b) => b.price - a.price);
      case 'stock-asc':
        return sorted.sort((a, b) => a.stock - b.stock);
      case 'stock-desc':
        return sorted.sort((a, b) => b.stock - a.stock);
      default:
        return sorted;
    }
  };

  const filteredProducts = sortProducts(
    products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase());

      const finalPrice = calculateFinalPrice(p.price, p.discount);
      const min = minPrice ? parseFloat(minPrice) : 0;
      const max = maxPrice ? parseFloat(maxPrice) : Infinity;
      const matchesPrice = finalPrice >= min && finalPrice <= max;

      return matchesSearch && matchesPrice;
    })
  );

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-[#0a0a0a]">Catálogo de Productos</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-[#0a0a0a] text-white px-5 py-2.5 rounded-xl flex items-center gap-2 hover:bg-[#1a1a1a] transition-colors duration-200"
        >
          <Plus size={20} strokeWidth={1.5} />
          Nuevo Producto
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-3 mb-6 items-end">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#a3a3a3]" size={18} strokeWidth={1.5} />
          <input
            type="text"
            placeholder="Buscar productos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white focus:outline-none focus:border-[rgba(0,0,0,0.15)] transition-colors duration-200"
          />
        </div>

        <div className="flex items-center gap-2">
          <ArrowUpDown size={18} className="text-[#737373] flex-shrink-0" strokeWidth={1.5} />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="flex-1 px-3 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white focus:outline-none focus:border-[rgba(0,0,0,0.15)] transition-colors duration-200"
          >
            <option value="name-asc">Nombre (A-Z)</option>
            <option value="name-desc">Nombre (Z-A)</option>
            <option value="category-asc">Categoría (A-Z)</option>
            <option value="category-desc">Categoría (Z-A)</option>
            <option value="stock-asc">Stock (Menor a Mayor)</option>
            <option value="stock-desc">Stock (Mayor a Menor)</option>
          </select>
        </div>

        <div className="flex gap-2">
          <div className="flex-1">
            <label className="block text-xs text-[#737373] mb-1.5">Precio Mínimo</label>
            <input
              type="number"
              placeholder="$0"
              step="0.01"
              min="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-full px-3 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white focus:outline-none focus:border-[rgba(0,0,0,0.15)] transition-colors duration-200"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs text-[#737373] mb-1.5">Precio Máximo</label>
            <input
              type="number"
              placeholder="Sin límite"
              step="0.01"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full px-3 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white focus:outline-none focus:border-[rgba(0,0,0,0.15)] transition-colors duration-200"
            />
          </div>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setSortBy('price-asc')}
          className={`px-4 py-2 rounded-xl text-sm transition-all duration-200 ${
            sortBy === 'price-asc' ? 'bg-[#0a0a0a] text-white' : 'bg-white border border-[rgba(0,0,0,0.06)] text-[#525252] hover:bg-[#f9f9f9] hover:border-[rgba(0,0,0,0.1)]'
          }`}
        >
          Precio: Menor a Mayor
        </button>
        <button
          onClick={() => setSortBy('price-desc')}
          className={`px-4 py-2 rounded-xl text-sm transition-all duration-200 ${
            sortBy === 'price-desc' ? 'bg-[#0a0a0a] text-white' : 'bg-white border border-[rgba(0,0,0,0.06)] text-[#525252] hover:bg-[#f9f9f9] hover:border-[rgba(0,0,0,0.1)]'
          }`}
        >
          Precio: Mayor a Menor
        </button>
        {(minPrice || maxPrice) && (
          <button
            onClick={() => {
              setMinPrice('');
              setMaxPrice('');
            }}
            className="px-4 py-2 rounded-xl text-sm bg-[#fef2f2] text-[#ef4444] hover:bg-[#fee2e2] transition-colors duration-200"
          >
            Limpiar Filtros de Precio
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {filteredProducts.map((product) => {
          const finalPrice = calculateFinalPrice(product.price, product.discount);
          const hasDiscount = product.discount > 0;

          return (
            <div
              key={product.id}
              onClick={() => setSelectedProduct(product)}
              className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] overflow-hidden cursor-pointer hover:border-[rgba(0,0,0,0.1)] hover:shadow-sm transition-all duration-200"
            >
              <div className="aspect-square bg-[#f5f5f5] relative overflow-hidden">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#d4d4d4]">
                    <Package size={48} strokeWidth={1.5} />
                  </div>
                )}
                {hasDiscount && (
                  <div className="absolute top-2 right-2 bg-[#ef4444] text-white px-2 py-1 rounded-full text-xs">
                    -{product.discount}%
                  </div>
                )}
                {product.stock <= product.minStock && (
                  <div className="absolute top-2 left-2 bg-[#f59e0b] text-white px-2 py-1 rounded-full text-xs">
                    Stock Bajo
                  </div>
                )}
              </div>

              <div className="p-4">
                <h3 className="text-sm text-[#0a0a0a] mb-2 line-clamp-2">{product.name}</h3>
                <div className="flex flex-col gap-1">
                  {hasDiscount ? (
                    <>
                      <p className="text-xs text-[#a3a3a3] line-through">${product.price.toFixed(2)}</p>
                      <p className="text-lg text-[#0a0a0a] tracking-tight">${finalPrice.toFixed(2)}</p>
                    </>
                  ) : (
                    <p className="text-lg text-[#0a0a0a] tracking-tight">${product.price.toFixed(2)}</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {selectedProduct && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-[#0a0a0a]">{selectedProduct.name}</h2>
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="text-[#737373] hover:text-[#0a0a0a] transition-colors duration-200"
                >
                  <X size={24} strokeWidth={1.5} />
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="aspect-square bg-[#f5f5f5] rounded-2xl overflow-hidden">
                  {selectedProduct.imageUrl ? (
                    <img
                      src={selectedProduct.imageUrl}
                      alt={selectedProduct.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#d4d4d4]">
                      <Package size={80} strokeWidth={1.5} />
                    </div>
                  )}
                </div>

                <div className="space-y-5">
                  <div>
                    <p className="text-xs text-[#737373] mb-2 uppercase tracking-wide">Descripción</p>
                    <p className="text-[#525252]">{selectedProduct.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-[#737373] mb-2 uppercase tracking-wide">Categoría</p>
                      <p className="text-[#0a0a0a]">{selectedProduct.category}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#737373] mb-2 uppercase tracking-wide">Unidad</p>
                      <p className="text-[#0a0a0a]">{selectedProduct.unit}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-[#737373] mb-2 uppercase tracking-wide">Stock Actual</p>
                      <p className={selectedProduct.stock <= selectedProduct.minStock ? 'text-[#ef4444]' : 'text-[#0a0a0a]'}>
                        {selectedProduct.stock} {selectedProduct.unit}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#737373] mb-2 uppercase tracking-wide">Stock Mínimo</p>
                      <p className="text-[#0a0a0a]">{selectedProduct.minStock} {selectedProduct.unit}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-[#737373] mb-2 uppercase tracking-wide">Precio</p>
                    {selectedProduct.discount > 0 ? (
                      <div className="flex items-center gap-3">
                        <p className="text-sm text-[#a3a3a3] line-through">${selectedProduct.price.toFixed(2)}</p>
                        <p className="text-2xl text-[#0a0a0a] tracking-tight">
                          ${calculateFinalPrice(selectedProduct.price, selectedProduct.discount).toFixed(2)}
                        </p>
                        <span className="bg-[#ef4444] text-white px-2 py-1 rounded-lg text-xs">
                          -{selectedProduct.discount}%
                        </span>
                      </div>
                    ) : (
                      <p className="text-2xl text-[#0a0a0a] tracking-tight">${selectedProduct.price.toFixed(2)}</p>
                    )}
                  </div>

                  <div className="flex gap-3 pt-5 border-t border-[rgba(0,0,0,0.06)]">
                    <button
                      onClick={() => handleEdit(selectedProduct)}
                      className="flex-1 bg-[#0a0a0a] text-white py-2.5 rounded-xl hover:bg-[#1a1a1a] transition-colors duration-200"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(selectedProduct.id)}
                      className="flex-1 bg-[#ef4444] text-white py-2.5 rounded-xl hover:bg-[#dc2626] transition-colors duration-200"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <h2 className="mb-6 text-[#0a0a0a]">
                {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
              </h2>
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm text-[#525252] mb-2">Nombre</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white focus:outline-none focus:border-[rgba(0,0,0,0.15)] transition-colors duration-200"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm text-[#525252] mb-2">Descripción</label>
                    <textarea
                      required
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white focus:outline-none focus:border-[rgba(0,0,0,0.15)] transition-colors duration-200 resize-none"
                      rows={3}
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm text-[#525252] mb-2">URL de Imagen</label>
                    <input
                      type="text"
                      placeholder="https://ejemplo.com/imagen.jpg"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white focus:outline-none focus:border-[rgba(0,0,0,0.15)] transition-colors duration-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-[#525252] mb-2">Categoría</label>
                    <input
                      type="text"
                      required
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white focus:outline-none focus:border-[rgba(0,0,0,0.15)] transition-colors duration-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-[#525252] mb-2">Unidad</label>
                    <input
                      type="text"
                      required
                      placeholder="ej: m2, kg, unidad"
                      value={formData.unit}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white focus:outline-none focus:border-[rgba(0,0,0,0.15)] transition-colors duration-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-[#525252] mb-2">Precio ($)</label>
                    <input
                      type="number"
                      required
                      step="0.01"
                      min="0"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white focus:outline-none focus:border-[rgba(0,0,0,0.15)] transition-colors duration-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-[#525252] mb-2">Stock</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white focus:outline-none focus:border-[rgba(0,0,0,0.15)] transition-colors duration-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-[#525252] mb-2">Stock Mínimo</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.minStock}
                      onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white focus:outline-none focus:border-[rgba(0,0,0,0.15)] transition-colors duration-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-[#525252] mb-2">Descuento (%)</label>
                    <input
                      type="number"
                      required
                      step="0.01"
                      min="0"
                      max="100"
                      value={formData.discount}
                      onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white focus:outline-none focus:border-[rgba(0,0,0,0.15)] transition-colors duration-200"
                    />
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button
                    type="submit"
                    className="flex-1 bg-[#0a0a0a] text-white py-2.5 rounded-xl hover:bg-[#1a1a1a] transition-colors duration-200"
                  >
                    {editingProduct ? 'Actualizar' : 'Crear'}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex-1 bg-[#f5f5f5] text-[#525252] py-2.5 rounded-xl hover:bg-[#e5e5e5] transition-colors duration-200"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
