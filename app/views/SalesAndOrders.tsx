import { useState, useEffect } from 'react';
import { Plus, Search, ShoppingCart, Receipt, Trash2 } from 'lucide-react';
import { Sale, Order, OrderItem, Product, Customer, InventoryMovement } from '../models';
import { ProductDAO, CustomerDAO, SaleDAO, OrderDAO, InventoryMovementDAO, generateId } from '../dao';
import { getCustomerFullName } from '../utils/customerUtils';

interface SalesAndOrdersProps {
  userRole: 'manager' | 'seller' | 'warehouse';
}

type TransactionType = 'sale' | 'order';

export function SalesAndOrders({ userRole }: SalesAndOrdersProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [transactionType, setTransactionType] = useState<TransactionType>('sale');
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<string>('efectivo');
  const [deliveryMethod, setDeliveryMethod] = useState<'En tienda' | 'A domicilio'>('En tienda');
  const [items, setItems] = useState<OrderItem[]>([]);
  const [productSearch, setProductSearch] = useState('');
  const [isAddingCustomer, setIsAddingCustomer] = useState(false);
  const [newCustomerForm, setNewCustomerForm] = useState({
    firstName: '',
    lastName: '',
    secondLastName: '',
    email: '',
    phoneCountryCode: '+52',
    phoneNumber: '',
    address: '',
    preferences: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setProducts(ProductDAO.getAll());
    setCustomers(CustomerDAO.getAll());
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
      return;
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

  const handleAddNewCustomer = () => {
    if (!newCustomerForm.firstName || !newCustomerForm.lastName || !newCustomerForm.phoneNumber) {
      alert('Los campos Nombres, Primer Apellido y Teléfono son obligatorios');
      return;
    }

    const newCustomer: Customer = {
      id: generateId(),
      firstName: newCustomerForm.firstName,
      lastName: newCustomerForm.lastName,
      secondLastName: newCustomerForm.secondLastName || undefined,
      email: newCustomerForm.email,
      phoneCountryCode: newCustomerForm.phoneCountryCode,
      phoneNumber: newCustomerForm.phoneNumber,
      address: newCustomerForm.address,
      preferences: newCustomerForm.preferences,
      loyaltyPoints: 0,
      discountPercentage: 0,
      createdAt: new Date().toISOString(),
    };

    const updatedCustomers = [...customers, newCustomer];
    CustomerDAO.save(updatedCustomers);
    setCustomers(updatedCustomers);
    setSelectedCustomer(newCustomer.id);
    setIsAddingCustomer(false);
    setNewCustomerForm({
      firstName: '',
      lastName: '',
      secondLastName: '',
      email: '',
      phoneCountryCode: '+52',
      phoneNumber: '',
      address: '',
      preferences: '',
    });
  };

  const handleCreateTransaction = () => {
    if (items.length === 0) {
      alert('Debe agregar productos');
      return;
    }

    if (transactionType === 'sale') {
      handleCreateSale();
    } else {
      handleCreateOrder();
    }
  };

  const handleCreateSale = () => {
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
      customerName: getCustomerFullName(customer),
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

    SaleDAO.save([...SaleDAO.getAll(), newSale]);
    ProductDAO.save(updatedProducts);
    InventoryMovementDAO.save([...InventoryMovementDAO.getAll(), ...movements]);

    setProducts(updatedProducts);

    alert('✅ Venta registrada exitosamente');
    resetModal();
  };

  const handleCreateOrder = () => {
    if (!selectedCustomer || selectedCustomer === 'cliente-comun') {
      alert('Para un pedido debe seleccionar un cliente registrado (no común)');
      return;
    }

    const customer = customers.find(c => c.id === selectedCustomer);
    if (!customer) return;

    const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const discountAmount = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice * item.discount / 100), 0);
    const customerDiscount = subtotal * (customer.discountPercentage / 100);
    const total = subtotal - discountAmount - customerDiscount;

    const newOrder: Order = {
      id: generateId(),
      customerId: customer.id,
      customerName: getCustomerFullName(customer),
      items,
      subtotal,
      discountAmount: discountAmount + customerDiscount,
      total,
      status: 'pending',
      deliveryMethod,
      createdAt: new Date().toISOString(),
      createdBy: 'Sistema',
    };

    OrderDAO.save([...OrderDAO.getAll(), newOrder]);

    alert(`✅ Pedido registrado exitosamente. Entrega: ${deliveryMethod}, Pago: ${paymentMethod}`);
    resetModal();
  };

  const resetModal = () => {
    setIsModalOpen(false);
    setTransactionType('sale');
    setSelectedCustomer('');
    setPaymentMethod('efectivo');
    setDeliveryMethod('En tienda');
    setItems([]);
    setProductSearch('');
    setIsAddingCustomer(false);
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(productSearch.toLowerCase()) && p.stock > 0
  );

  const itemsTotal = items.reduce((sum, item) => sum + item.subtotal, 0);

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-[#0a0a0a]">Ventas y Pedidos</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-[#0a0a0a] text-white px-5 py-2.5 rounded-xl flex items-center gap-2 hover:bg-[#1a1a1a] transition-colors duration-200"
        >
          <Plus size={20} strokeWidth={1.5} />
          Nueva Transacción
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-12 text-center">
        <div className="flex flex-col items-center gap-4">
          <ShoppingCart size={64} className="text-[#d4d4d4]" strokeWidth={1.5} />
          <div>
            <h2 className="text-xl font-medium text-[#0a0a0a] mb-2">Registra ventas y pedidos</h2>
            <p className="text-[#737373]">Haz clic en "Nueva Transacción" para comenzar</p>
            <p className="text-sm text-[#a3a3a3] mt-2">Las ventas actualizan el stock inmediatamente. Los pedidos esperan despacho.</p>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-lg">
            <div className="p-8">
              <h2 className="text-2xl font-semibold text-[#0a0a0a] mb-6">Nueva Transacción</h2>

              <div className="mb-6">
                <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Tipo de Transacción</label>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setTransactionType('sale');
                      setSelectedCustomer('');
                    }}
                    className={`flex-1 px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                      transactionType === 'sale' ? 'bg-[#0a0a0a] text-white' : 'bg-[#d4d4d4] text-[#525252] hover:bg-[#a3a3a3]'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <Receipt size={20} strokeWidth={1.5} />
                      Venta
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      setTransactionType('order');
                      if (selectedCustomer === 'cliente-comun') {
                        setSelectedCustomer('');
                      }
                    }}
                    className={`flex-1 px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                      transactionType === 'order' ? 'bg-[#0a0a0a] text-white' : 'bg-[#d4d4d4] text-[#525252] hover:bg-[#a3a3a3]'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <ShoppingCart size={20} strokeWidth={1.5} />
                      Pedido
                    </div>
                  </button>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">
                  Cliente {transactionType === 'sale' ? '(Opcional)' : '(Obligatorio - No común)'}
                </label>
                {isAddingCustomer ? (
                  <div className="border border-[rgba(0,0,0,0.06)] rounded-2xl p-6 space-y-4 bg-[#fafafa]">
                    <h3 className="text-sm font-medium text-[#0a0a0a]">Registrar Nuevo Cliente</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Nombres *"
                        value={newCustomerForm.firstName}
                        onChange={(e) => setNewCustomerForm({ ...newCustomerForm, firstName: e.target.value })}
                        className="px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl text-sm bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Primer Apellido *"
                        value={newCustomerForm.lastName}
                        onChange={(e) => setNewCustomerForm({ ...newCustomerForm, lastName: e.target.value })}
                        className="px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl text-sm bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Segundo Apellido (opcional)"
                        value={newCustomerForm.secondLastName}
                        onChange={(e) => setNewCustomerForm({ ...newCustomerForm, secondLastName: e.target.value })}
                        className="px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl text-sm bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                      />
                      <input
                        type="email"
                        placeholder="Email"
                        value={newCustomerForm.email}
                        onChange={(e) => setNewCustomerForm({ ...newCustomerForm, email: e.target.value })}
                        className="px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl text-sm bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="+52"
                          value={newCustomerForm.phoneCountryCode}
                          onChange={(e) => {
                            const value = e.target.value.replace(/[^0-9+]/g, '');
                            if (value.length <= 3) {
                              setNewCustomerForm({ ...newCustomerForm, phoneCountryCode: value });
                            }
                          }}
                          className="w-20 px-3 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl text-sm bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                          required
                        />
                        <input
                          type="tel"
                          placeholder="Teléfono *"
                          value={newCustomerForm.phoneNumber}
                          onChange={(e) => {
                            const value = e.target.value.replace(/[^0-9]/g, '');
                            if (value.length <= 10) {
                              setNewCustomerForm({ ...newCustomerForm, phoneNumber: value });
                            }
                          }}
                          className="flex-1 px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl text-sm bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                          required
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Dirección"
                        value={newCustomerForm.address}
                        onChange={(e) => setNewCustomerForm({ ...newCustomerForm, address: e.target.value })}
                        className="px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl text-sm bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                      />
                      <input
                        type="text"
                        placeholder="Preferencias (opcional)"
                        value={newCustomerForm.preferences}
                        onChange={(e) => setNewCustomerForm({ ...newCustomerForm, preferences: e.target.value })}
                        className="px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl text-sm bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200 col-span-2"
                      />
                    </div>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={handleAddNewCustomer}
                        className="flex-1 bg-[#10b981] text-white py-2.5 rounded-xl hover:bg-[#059669] text-sm font-medium transition-colors duration-200"
                      >
                        Guardar Cliente
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsAddingCustomer(false)}
                        className="flex-1 bg-[#d4d4d4] text-[#525252] py-2.5 rounded-xl hover:bg-[#a3a3a3] text-sm font-medium transition-colors duration-200"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <select
                      value={selectedCustomer}
                      onChange={(e) => setSelectedCustomer(e.target.value)}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                    >
                      {transactionType === 'sale' && <option value="">Cliente Común</option>}
                      {transactionType === 'order' && <option value="">Seleccione un cliente</option>}
                      {customers.filter(c => c.id !== 'cliente-comun' && (transactionType === 'sale' || c.id !== 'cliente-comun')).map((customer) => (
                        <option key={customer.id} value={customer.id}>
                          {getCustomerFullName(customer)} {customer.discountPercentage > 0 && `(${customer.discountPercentage}% descuento)`}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setIsAddingCustomer(true)}
                      className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] text-[#0a0a0a] rounded-xl hover:bg-[#fafafa] hover:border-[rgba(0,0,0,0.1)] text-sm font-medium transition-all duration-200"
                    >
                      + Registrar Nuevo Cliente
                    </button>
                  </div>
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

              {transactionType === 'order' && (
                <div className="mb-6">
                  <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Forma de Entrega</label>
                  <select
                    value={deliveryMethod}
                    onChange={(e) => setDeliveryMethod(e.target.value as 'En tienda' | 'A domicilio')}
                    className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                  >
                    <option value="En tienda">En tienda</option>
                    <option value="A domicilio">A domicilio</option>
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
                      <div className="text-sm text-[#737373] mt-1">Stock: {product.stock} {product.unit}</div>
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
                          <th className="px-4 py-3 text-xs text-[#737373] uppercase tracking-wide text-right">Descuento %</th>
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
                  onClick={handleCreateTransaction}
                  className="flex-1 bg-[#0a0a0a] text-white py-2.5 rounded-xl hover:bg-[#1a1a1a] font-medium transition-colors duration-200"
                >
                  Registrar {transactionType === 'sale' ? 'Venta' : 'Pedido'}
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
