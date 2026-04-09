import { useState, useEffect } from 'react';
import { Package, TrendingDown, AlertTriangle, History, Search, ArrowUpDown } from 'lucide-react';
import { Product, InventoryMovement } from '../models';
import { ProductDAO, InventoryMovementDAO, generateId } from '../dao';

type SortField = 'name' | 'category' | 'stock';
type SortOrder = 'asc' | 'desc';

export function InventoryControl() {
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [adjustmentType, setAdjustmentType] = useState<'add' | 'remove'>('add');
  const [adjustmentQuantity, setAdjustmentQuantity] = useState<string>('');
  const [adjustmentReason, setAdjustmentReason] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setProducts(ProductDAO.getAll());
    setMovements(InventoryMovementDAO.getAll());
  };

  const handleAdjustment = (e: React.FormEvent) => {
    e.preventDefault();

    const product = products.find(p => p.id === selectedProduct);
    if (!product) return;

    const quantity = parseInt(adjustmentQuantity);
    const newQuantity = adjustmentType === 'add' ? quantity : -quantity;

    const updatedProducts = products.map(p =>
      p.id === selectedProduct
        ? { ...p, stock: p.stock + newQuantity, updatedAt: new Date().toISOString() }
        : p
    );

    const movement: InventoryMovement = {
      id: generateId(),
      productId: product.id,
      productName: product.name,
      quantity: newQuantity,
      type: 'adjustment',
      reference: adjustmentReason,
      createdAt: new Date().toISOString(),
    };

    ProductDAO.save(updatedProducts);
    InventoryMovementDAO.save([...movements, movement]);

    setProducts(updatedProducts);
    setMovements([...movements, movement]);

    setSelectedProduct('');
    setAdjustmentQuantity('');
    setAdjustmentReason('');
  };

  const lowStockProducts = products.filter(p => p.stock <= p.minStock);
  const recentMovements = [...movements].reverse().slice(0, 20);

  // Filtrar productos basado en el término de búsqueda
  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Sugerencias para el buscador
  const suggestions = searchTerm.length > 0 ? filteredProducts.slice(0, 5) : [];

  // Ordenar productos
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    let comparison = 0;

    switch (sortField) {
      case 'name':
        comparison = a.name.localeCompare(b.name);
        break;
      case 'category':
        comparison = a.category.localeCompare(b.category);
        break;
      case 'stock':
        comparison = a.stock - b.stock;
        break;
    }

    return sortOrder === 'asc' ? comparison : -comparison;
  });

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold text-[#0a0a0a] mb-6">Control de Inventario</h1>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-6 hover:border-[rgba(0,0,0,0.1)] hover:shadow-sm transition-all duration-200">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-medium text-[#0a0a0a]">
            <Package size={20} strokeWidth={1.5} />
            Ajuste Manual de Inventario
          </h2>
          <form onSubmit={handleAdjustment}>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Producto</label>
                <select
                  required
                  value={selectedProduct}
                  onChange={(e) => setSelectedProduct(e.target.value)}
                  className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                >
                  <option value="">Seleccione un producto</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} (Stock actual: {product.stock} {product.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Tipo de Ajuste</label>
                <div className="flex gap-4">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      value="add"
                      checked={adjustmentType === 'add'}
                      onChange={(e) => setAdjustmentType(e.target.value as 'add')}
                      className="mr-2 w-4 h-4 accent-[#0a0a0a]"
                    />
                    <span className="text-[#0a0a0a]">Agregar Stock</span>
                  </label>
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      value="remove"
                      checked={adjustmentType === 'remove'}
                      onChange={(e) => setAdjustmentType(e.target.value as 'remove')}
                      className="mr-2 w-4 h-4 accent-[#0a0a0a]"
                    />
                    <span className="text-[#0a0a0a]">Retirar Stock</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Cantidad</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={adjustmentQuantity}
                  onChange={(e) => setAdjustmentQuantity(e.target.value)}
                  className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                />
              </div>

              <div>
                <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Razón del Ajuste</label>
                <input
                  type="text"
                  required
                  placeholder="ej: Conteo físico, producto dañado, etc."
                  value={adjustmentReason}
                  onChange={(e) => setAdjustmentReason(e.target.value)}
                  className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#0a0a0a] text-white py-2.5 rounded-xl hover:bg-[#1a1a1a] font-medium transition-colors duration-200"
              >
                Registrar Ajuste
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-6 hover:border-[rgba(0,0,0,0.1)] hover:shadow-sm transition-all duration-200">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-medium text-[#0a0a0a]">
            <AlertTriangle size={20} strokeWidth={1.5} className="text-[#ef4444]" />
            Productos con Stock Bajo
          </h2>
          {lowStockProducts.length === 0 ? (
            <p className="text-[#a3a3a3] text-center py-8">No hay productos con stock bajo</p>
          ) : (
            <div className="space-y-3">
              {lowStockProducts.map((product) => (
                <div key={product.id} className="flex justify-between items-center p-4 bg-[#fef2f2] rounded-xl border border-[#fee2e2]">
                  <div>
                    <p className="font-medium text-[#0a0a0a]">{product.name}</p>
                    <p className="text-sm text-[#737373]">
                      Stock: {product.stock} {product.unit} (Mínimo: {product.minStock})
                    </p>
                  </div>
                  <TrendingDown className="text-[#ef4444]" size={20} strokeWidth={1.5} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-6 mb-6 hover:border-[rgba(0,0,0,0.1)] hover:shadow-sm transition-all duration-200">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-medium text-[#0a0a0a]">
          <History size={20} strokeWidth={1.5} />
          Movimientos de Inventario Recientes
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#fafafa] border-b border-[rgba(0,0,0,0.06)]">
              <tr>
                <th className="px-4 py-3 text-left text-xs text-[#737373] uppercase tracking-wide">Fecha</th>
                <th className="px-4 py-3 text-left text-xs text-[#737373] uppercase tracking-wide">Producto</th>
                <th className="px-4 py-3 text-left text-xs text-[#737373] uppercase tracking-wide">Tipo</th>
                <th className="px-4 py-3 text-right text-xs text-[#737373] uppercase tracking-wide">Cantidad</th>
                <th className="px-4 py-3 text-left text-xs text-[#737373] uppercase tracking-wide">Referencia</th>
              </tr>
            </thead>
            <tbody>
              {recentMovements.map((movement) => (
                <tr key={movement.id} className="border-b border-[rgba(0,0,0,0.06)] last:border-b-0">
                  <td className="px-4 py-3 text-sm text-[#525252]">
                    {new Date(movement.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-[#0a0a0a]">{movement.productName}</td>
                  <td className="px-4 py-3">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      movement.type === 'purchase' ? 'bg-[#d1fae5] text-[#059669]' :
                      movement.type === 'sale' ? 'bg-[#dbeafe] text-[#2563eb]' :
                      'bg-[#fef3c7] text-[#f59e0b]'
                    }`}>
                      {movement.type === 'purchase' ? 'Compra' :
                       movement.type === 'sale' ? 'Venta' : 'Ajuste'}
                    </span>
                  </td>
                  <td className={`px-4 py-3 text-right font-medium ${
                    movement.quantity > 0 ? 'text-[#059669]' : 'text-[#ef4444]'
                  }`}>
                    {movement.quantity > 0 ? '+' : ''}{movement.quantity}
                  </td>
                  <td className="px-4 py-3 text-sm text-[#737373]">{movement.reference}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-6 hover:border-[rgba(0,0,0,0.1)] hover:shadow-sm transition-all duration-200">
        <h2 className="mb-4 text-lg font-medium text-[#0a0a0a]">Estado General del Inventario</h2>

        {/* Buscador con autocompletado */}
        <div className="mb-4 relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#a3a3a3]" size={20} strokeWidth={1.5} />
          <input
            type="text"
            placeholder="Buscar productos por nombre o categoría..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            className="w-full pl-12 pr-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
          />

          {/* Dropdown de sugerencias */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[rgba(0,0,0,0.06)] rounded-xl shadow-lg z-10 max-h-60 overflow-y-auto">
              {suggestions.map((product) => (
                <div
                  key={product.id}
                  onClick={() => {
                    setSearchTerm(product.name);
                    setShowSuggestions(false);
                  }}
                  className="p-3 hover:bg-[#fafafa] cursor-pointer border-b border-[rgba(0,0,0,0.06)] last:border-b-0 transition-colors duration-200"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-[#0a0a0a] font-medium">{product.name}</p>
                      <p className="text-sm text-[#737373]">{product.category}</p>
                    </div>
                    <p className="text-sm text-[#525252]">Stock: {product.stock} {product.unit}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#fafafa] border-b border-[rgba(0,0,0,0.06)]">
              <tr>
                <th
                  onClick={() => handleSort('name')}
                  className="px-4 py-3 text-left text-xs text-[#737373] uppercase tracking-wide cursor-pointer hover:bg-[#f0f0f0] transition-colors duration-200"
                >
                  <div className="flex items-center gap-2">
                    Producto
                    <ArrowUpDown size={14} className={sortField === 'name' ? 'text-[#0a0a0a]' : 'text-[#d4d4d4]'} strokeWidth={1.5} />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('category')}
                  className="px-4 py-3 text-left text-xs text-[#737373] uppercase tracking-wide cursor-pointer hover:bg-[#f0f0f0] transition-colors duration-200"
                >
                  <div className="flex items-center gap-2">
                    Categoría
                    <ArrowUpDown size={14} className={sortField === 'category' ? 'text-[#0a0a0a]' : 'text-[#d4d4d4]'} strokeWidth={1.5} />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('stock')}
                  className="px-4 py-3 text-right text-xs text-[#737373] uppercase tracking-wide cursor-pointer hover:bg-[#f0f0f0] transition-colors duration-200"
                >
                  <div className="flex items-center justify-end gap-2">
                    Stock Actual
                    <ArrowUpDown size={14} className={sortField === 'stock' ? 'text-[#0a0a0a]' : 'text-[#d4d4d4]'} strokeWidth={1.5} />
                  </div>
                </th>
                <th className="px-4 py-3 text-right text-xs text-[#737373] uppercase tracking-wide">Stock Mínimo</th>
                <th className="px-4 py-3 text-center text-xs text-[#737373] uppercase tracking-wide">Estado</th>
              </tr>
            </thead>
            <tbody>
              {sortedProducts.map((product) => {
                const isLow = product.stock <= product.minStock;
                const isCritical = product.stock <= product.minStock * 0.5;

                return (
                  <tr key={product.id} className="border-b border-[rgba(0,0,0,0.06)] last:border-b-0 hover:bg-[#fafafa] transition-colors duration-200">
                    <td className="px-4 py-3 text-[#0a0a0a] font-medium">{product.name}</td>
                    <td className="px-4 py-3 text-sm text-[#525252]">{product.category}</td>
                    <td className="px-4 py-3 text-right text-[#0a0a0a]">
                      {product.stock} {product.unit}
                    </td>
                    <td className="px-4 py-3 text-right text-[#525252]">
                      {product.minStock} {product.unit}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium inline-block ${
                        isCritical ? 'bg-[#fee2e2] text-[#ef4444]' :
                        isLow ? 'bg-[#fef3c7] text-[#f59e0b]' :
                        'bg-[#d1fae5] text-[#059669]'
                      }`}>
                        {isCritical ? 'Crítico' : isLow ? 'Bajo' : 'Normal'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
