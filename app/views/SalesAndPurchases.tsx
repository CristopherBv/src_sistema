import { useState, useEffect } from 'react';
import { Plus, Search, DollarSign, ShoppingBag, Receipt, Trash2 } from 'lucide-react';
import { Sale, Purchase, Product, Customer, Supplier, OrderItem, InventoryMovement } from '../models';
import { ProductDAO, CustomerDAO, SupplierDAO, SaleDAO, PurchaseDAO, InventoryMovementDAO, generateId } from '../dao';

interface SalesAndPurchasesProps {
  userRole: 'manager' | 'seller' | 'warehouse';
}

export function SalesAndPurchases({ userRole }: SalesAndPurchasesProps) {
  const [activeTab, setActiveTab] = useState<'sales' | 'purchases'>('sales');
  const [sales, setSales] = useState<Sale[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [selectedSupplier, setSelectedSupplier] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<string>('efectivo');
  const [items, setItems] = useState<OrderItem[]>([]);
  const [productSearch, setProductSearch] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setSales(SaleDAO.getAll());
    setPurchases(PurchaseDAO.getAll());
    setProducts(ProductDAO.getAll());
    setCustomers(CustomerDAO.getAll());
    setSuppliers(SupplierDAO.getAll());
  };

  const addItem = (product: Product) => {
    const existingItem = items.find(item => item.productId === product.id);

    if (existingItem) {
      setItems(items.map(item =>
        item.productId === product.id
          ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * item.unitPrice * (1 - item.discount / 100) }
          : item
      ));
    } else {
      const newItem: OrderItem = {
        productId: product.id,
        productName: product.name,
        quantity: 1,
        unitPrice: product.price,
        discount: product.discount,
        subtotal: product.price * (1 - product.discount / 100),
      };
      setItems([...items, newItem]);
    }
  };

  const updateItemQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      return; // Don't allow 0 or negative quantities
    }
    setItems(items.map(item =>
      item.productId === productId
        ? { ...item, quantity, subtotal: quantity * item.unitPrice * (1 - item.discount / 100) }
        : item
    ));
  };

  const updateItemDiscount = (productId: string, discount: number) => {
    setItems(items.map(item =>
      item.productId === productId
        ? { ...item, discount, subtotal: item.quantity * item.unitPrice * (1 - discount / 100) }
        : item
    ));
  };

  const removeItem = (productId: string) => {
    setItems(items.filter(item => item.productId !== productId));
  };

  const handleCreateSale = () => {
    if (items.length === 0) {
      alert('Debe agregar productos a la venta');
      return;
    }

    let customer: Customer | undefined;

    if (selectedCustomer) {
      customer = customers.find(c => c.id === selectedCustomer);
    } else {
      customer = customers.find(c => c.id === 'cliente-comun');
    }

    if (!customer) return;

    const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const discountAmount = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice * item.discount / 100), 0);
    const customerDiscount = subtotal * (customer.discountPercentage / 100);
    const total = subtotal - discountAmount - customerDiscount;

    const newSale: Sale = {
      id: generateId(),
      orderId: '',
      customerId: customer.id,
      customerName: customer.name,
      items,
      subtotal,
      discountAmount: discountAmount + customerDiscount,
      total,
      paymentMethod,
      createdAt: new Date().toISOString(),
      createdBy: 'Sistema',
    };

    const updatedProducts = products.map(p => {
      const item = items.find(i => i.productId === p.id);
      if (item) {
        return { ...p, stock: p.stock - item.quantity, updatedAt: new Date().toISOString() };
      }
      return p;
    });

    const movements: InventoryMovement[] = items.map(item => ({
      id: generateId(),
      productId: item.productId,
      productName: item.productName,
      quantity: -item.quantity,
      type: 'sale' as const,
      reference: `Venta #${newSale.id.slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    }));

    if (customer.id !== 'cliente-comun') {
      const updatedCustomer = {
        ...customer,
        loyaltyPoints: customer.loyaltyPoints + Math.floor(total / 10),
      };
      CustomerDAO.save(customers.map(c => c.id === customer.id ? updatedCustomer : c));
      setCustomers(customers.map(c => c.id === customer.id ? updatedCustomer : c));
    }

    SaleDAO.save([...sales, newSale]);
    ProductDAO.save(updatedProducts);
    InventoryMovementDAO.save([...InventoryMovementDAO.getAll(), ...movements]);

    setSales([...sales, newSale]);
    setProducts(updatedProducts);

    resetModal();
  };

  const handleCreatePurchase = () => {
    if (!selectedSupplier || items.length === 0) {
      alert('Debe seleccionar un proveedor y agregar productos');
      return;
    }

    const supplier = suppliers.find(s => s.id === selectedSupplier);
    if (!supplier) return;

    const total = items.reduce((sum, item) => sum + item.subtotal, 0);

    const newPurchase: Purchase = {
      id: generateId(),
      supplierId: supplier.id,
      supplierName: supplier.name,
      items,
      total,
      status: 'pending',
      createdAt: new Date().toISOString(),
      createdBy: 'Sistema',
    };

    const updatedProducts = products.map(p => {
      const item = items.find(i => i.productId === p.id);
      if (item) {
        return { ...p, updatedAt: new Date().toISOString() };
      }
      return p;
    });

    const movements: InventoryMovement[] = items.map(item => ({
      id: generateId(),
      productId: item.productId,
      productName: item.productName,
      quantity: item.quantity,
      type: 'purchase' as const,
      reference: `Compra pendiente #${newPurchase.id.slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    }));

    PurchaseDAO.save([...purchases, newPurchase]);
    ProductDAO.save(updatedProducts);
    InventoryMovementDAO.save([...InventoryMovementDAO.getAll(), ...movements]);

    setPurchases([...purchases, newPurchase]);
    setProducts(updatedProducts);

    alert('✅ Compra registrada. El stock se actualizará cuando el almacenista confirme la recepción.');
    resetModal();
  };

  const resetModal = () => {
    setIsModalOpen(false);
    setSelectedCustomer('');
    setSelectedSupplier('');
    setPaymentMethod('efectivo');
    setItems([]);
    setProductSearch('');
  };

  const filteredSales = sales.filter(s =>
    s.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPurchases = purchases.filter(p =>
    p.supplierName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(productSearch.toLowerCase())
  );

  const itemsTotal = items.reduce((sum, item) => sum + item.subtotal, 0);

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-[#0a0a0a]">Registro de {activeTab === 'sales' ? 'Ventas' : 'Compras'}</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-[#0a0a0a] text-white px-5 py-2.5 rounded-xl flex items-center gap-2 hover:bg-[#1a1a1a] transition-colors duration-200"
        >
          <Plus size={20} strokeWidth={1.5} />
          Nueva {activeTab === 'sales' ? 'Venta' : 'Compra'}
        </button>
      </div>

      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setActiveTab('sales')}
          className={`px-6 py-2.5 rounded-xl font-medium transition-all duration-200 ${
            activeTab === 'sales' ? 'bg-[#0a0a0a] text-white' : 'bg-[#d4d4d4] text-[#525252] hover:bg-[#a3a3a3]'
          }`}
        >
          <div className="flex items-center gap-2">
            <DollarSign size={20} strokeWidth={1.5} />
            Ventas
          </div>
        </button>
        <button
          onClick={() => setActiveTab('purchases')}
          className={`px-6 py-2.5 rounded-xl font-medium transition-all duration-200 ${
            activeTab === 'purchases' ? 'bg-[#0a0a0a] text-white' : 'bg-[#d4d4d4] text-[#525252] hover:bg-[#a3a3a3]'
          }`}
        >
          <div className="flex items-center gap-2">
            <ShoppingBag size={20} strokeWidth={1.5} />
            Compras
          </div>
        </button>
      </div>

      <div className="mb-6 relative">
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#a3a3a3]" size={20} strokeWidth={1.5} />
        <input
          type="text"
          placeholder={`Buscar ${activeTab === 'sales' ? 'ventas' : 'compras'}...`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-12 pr-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
        />
      </div>

      {activeTab === 'sales' ? (
        <div className="grid gap-4">
          {filteredSales.map((sale) => (
            <div key={sale.id} className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-6 hover:border-[rgba(0,0,0,0.1)] hover:shadow-sm transition-all duration-200">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="flex items-center gap-2 text-lg font-medium text-[#0a0a0a] mb-2">
                    <Receipt size={20} strokeWidth={1.5} />
                    Venta #{sale.id.slice(0, 8)}
                  </h3>
                  <p className="text-sm text-[#525252]">Cliente: {sale.customerName}</p>
                  <p className="text-sm text-[#737373]">Método de pago: {sale.paymentMethod}</p>
                  <p className="text-sm text-[#737373]">Fecha: {new Date(sale.createdAt).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-semibold text-[#0a0a0a]">${sale.total.toFixed(2)}</p>
                </div>
              </div>
              <div className="border-t border-[rgba(0,0,0,0.06)] pt-4">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-[#737373] uppercase tracking-wide">
                      <th className="pb-2">Producto</th>
                      <th className="pb-2 text-right">Cantidad</th>
                      <th className="pb-2 text-right">Precio</th>
                      <th className="pb-2 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sale.items.map((item, index) => (
                      <tr key={index}>
                        <td className="py-2 text-[#0a0a0a]">{item.productName}</td>
                        <td className="py-2 text-right text-[#525252]">{item.quantity}</td>
                        <td className="py-2 text-right text-[#525252]">${item.unitPrice.toFixed(2)}</td>
                        <td className="py-2 text-right text-[#0a0a0a] font-medium">${item.subtotal.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredPurchases.map((purchase) => (
            <div key={purchase.id} className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-6 hover:border-[rgba(0,0,0,0.1)] hover:shadow-sm transition-all duration-200">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="flex items-center gap-2 text-lg font-medium text-[#0a0a0a] mb-2">
                    <ShoppingBag size={20} strokeWidth={1.5} />
                    Compra #{purchase.id.slice(0, 8)}
                  </h3>
                  <p className="text-sm text-[#525252]">Proveedor: {purchase.supplierName}</p>
                  <p className="text-sm text-[#737373]">Fecha: {new Date(purchase.createdAt).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-semibold text-[#0a0a0a]">${purchase.total.toFixed(2)}</p>
                </div>
              </div>
              <div className="border-t border-[rgba(0,0,0,0.06)] pt-4">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-[#737373] uppercase tracking-wide">
                      <th className="pb-2">Producto</th>
                      <th className="pb-2 text-right">Cantidad</th>
                      <th className="pb-2 text-right">Precio</th>
                      <th className="pb-2 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {purchase.items.map((item, index) => (
                      <tr key={index}>
                        <td className="py-2 text-[#0a0a0a]">{item.productName}</td>
                        <td className="py-2 text-right text-[#525252]">{item.quantity}</td>
                        <td className="py-2 text-right text-[#525252]">${item.unitPrice.toFixed(2)}</td>
                        <td className="py-2 text-right text-[#0a0a0a] font-medium">${item.subtotal.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-lg">
            <div className="p-8">
              <h2 className="text-2xl font-semibold text-[#0a0a0a] mb-6">Nueva {activeTab === 'sales' ? 'Venta' : 'Compra'}</h2>

              {activeTab === 'sales' ? (
                <>
                  <div className="mb-6">
                    <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Cliente (Opcional)</label>
                    <select
                      value={selectedCustomer}
                      onChange={(e) => setSelectedCustomer(e.target.value)}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                    >
                      <option value="">Cliente Común (Sin registro)</option>
                      {customers.filter(c => c.id !== 'cliente-comun').map((customer) => (
                        <option key={customer.id} value={customer.id}>
                          {customer.name}
                        </option>
                      ))}
                    </select>
                    {selectedCustomer && customers.find(c => c.id === selectedCustomer)?.discountPercentage > 0 && (
                      <p className="text-sm text-[#059669] mt-2">
                        Este cliente tiene {customers.find(c => c.id === selectedCustomer)?.discountPercentage}% de descuento adicional
                      </p>
                    )}
                  </div>
                  <div className="mb-6">
                    <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Método de Pago</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                    >
                      <option value="efectivo">Efectivo</option>
                      <option value="tarjeta">Tarjeta</option>
                      <option value="transferencia">Transferencia</option>
                      <option value="credito">Crédito</option>
                    </select>
                  </div>
                </>
              ) : (
                <div className="mb-6">
                  <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Proveedor</label>
                  <select
                    value={selectedSupplier}
                    onChange={(e) => setSelectedSupplier(e.target.value)}
                    className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                  >
                    <option value="">Seleccione un proveedor</option>
                    {suppliers.map((supplier) => (
                      <option key={supplier.id} value={supplier.id}>
                        {supplier.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="mb-6">
                <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Buscar Producto</label>
                <input
                  type="text"
                  placeholder="Buscar productos..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                />
              </div>

              {productSearch && (
                <div className="mb-6 max-h-60 overflow-y-auto border border-[rgba(0,0,0,0.06)] rounded-xl bg-white">
                  {filteredProducts.map((product) => (
                    <div
                      key={product.id}
                      onClick={() => {
                        addItem(product);
                        setProductSearch('');
                      }}
                      className="p-4 hover:bg-[#fafafa] cursor-pointer border-b border-[rgba(0,0,0,0.06)] last:border-b-0 transition-colors duration-200"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[#0a0a0a] font-medium">{product.name}</span>
                        <span className="text-[#525252]">${product.price.toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-sm font-medium text-[#0a0a0a] mb-3">Productos</h3>
                {items.length === 0 ? (
                  <p className="text-[#a3a3a3] text-sm py-8 text-center bg-[#fafafa] rounded-xl">No hay productos agregados</p>
                ) : (
                  <div className="border border-[rgba(0,0,0,0.06)] rounded-xl overflow-hidden">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left bg-[#fafafa] border-b border-[rgba(0,0,0,0.06)]">
                          <th className="px-4 py-3 text-xs text-[#737373] uppercase tracking-wide">Producto</th>
                          <th className="px-4 py-3 text-xs text-[#737373] uppercase tracking-wide text-right">Cantidad</th>
                          <th className="px-4 py-3 text-xs text-[#737373] uppercase tracking-wide text-right">Precio</th>
                          {activeTab === 'sales' && (
                            <th className="px-4 py-3 text-xs text-[#737373] uppercase tracking-wide text-right">Descuento %</th>
                          )}
                          <th className="px-4 py-3 text-xs text-[#737373] uppercase tracking-wide text-right">Subtotal</th>
                          <th className="px-4 py-3 text-xs text-[#737373] uppercase tracking-wide text-center">Eliminar</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((item) => (
                          <tr key={item.productId} className="border-b border-[rgba(0,0,0,0.06)] last:border-b-0">
                            <td className="px-4 py-3 text-[#0a0a0a]">{item.productName}</td>
                            <td className="px-4 py-3 text-right">
                              <input
                                type="number"
                                min="1"
                                value={item.quantity}
                                onChange={(e) => updateItemQuantity(item.productId, parseInt(e.target.value) || 1)}
                                className="w-20 px-3 py-1.5 border border-[rgba(0,0,0,0.06)] rounded-lg text-right bg-white text-[#0a0a0a] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                              />
                            </td>
                            <td className="px-4 py-3 text-right text-[#525252]">${item.unitPrice.toFixed(2)}</td>
                            {activeTab === 'sales' && (
                              <td className="px-4 py-3 text-right">
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  value={item.discount}
                                  onChange={(e) => updateItemDiscount(item.productId, parseInt(e.target.value) || 0)}
                                  disabled={userRole === 'seller'}
                                  className="w-16 px-3 py-1.5 border border-[rgba(0,0,0,0.06)] rounded-lg text-right bg-white text-[#0a0a0a] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200 disabled:bg-[#f5f5f5] disabled:cursor-not-allowed disabled:text-[#a3a3a3]"
                                />
                              </td>
                            )}
                            <td className="px-4 py-3 text-right text-[#0a0a0a] font-medium">${item.subtotal.toFixed(2)}</td>
                            <td className="px-4 py-3 text-center">
                              <button
                                onClick={() => removeItem(item.productId)}
                                className="p-2 text-[#ef4444] hover:bg-[#fee2e2] rounded-lg transition-colors duration-200"
                                title="Eliminar producto"
                              >
                                <Trash2 size={18} strokeWidth={1.5} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="text-right mb-6 text-xl font-semibold text-[#0a0a0a]">
                Total: ${itemsTotal.toFixed(2)}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={activeTab === 'sales' ? handleCreateSale : handleCreatePurchase}
                  className="flex-1 bg-[#0a0a0a] text-white py-2.5 rounded-xl hover:bg-[#1a1a1a] font-medium transition-colors duration-200"
                >
                  Registrar {activeTab === 'sales' ? 'Venta' : 'Compra'}
                </button>
                <button
                  onClick={resetModal}
                  className="flex-1 bg-[#d4d4d4] text-[#525252] py-2.5 rounded-xl hover:bg-[#a3a3a3] font-medium transition-colors duration-200"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
