import { useState, useEffect } from 'react';
import { Plus, ShoppingCart, Check, X, Search, Trash2 } from 'lucide-react';
import { Order, OrderItem, Product, Customer } from '../models';
import { ProductDAO, CustomerDAO, OrderDAO, generateId } from '../dao';

interface OrderManagementProps {
  userRole: 'manager' | 'seller' | 'warehouse';
}

export function OrderManagement({ userRole }: OrderManagementProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [productSearch, setProductSearch] = useState('');
  const [isAddingCustomer, setIsAddingCustomer] = useState(false);
  const [newCustomerForm, setNewCustomerForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    preferences: '',
    discountPercentage: '0',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setOrders(OrderDAO.getAll());
    setProducts(ProductDAO.getAll());
    setCustomers(CustomerDAO.getAll());
  };

  const addItemToOrder = (product: Product) => {
    const existingItem = orderItems.find(item => item.productId === product.id);

    if (existingItem) {
      setOrderItems(orderItems.map(item =>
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
      setOrderItems([...orderItems, newItem]);
    }
  };

  const updateItemQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      return; // Don't allow 0 or negative quantities
    }
    setOrderItems(orderItems.map(item =>
      item.productId === productId
        ? { ...item, quantity, subtotal: quantity * item.unitPrice * (1 - item.discount / 100) }
        : item
    ));
  };

  const updateItemDiscount = (productId: string, discount: number) => {
    setOrderItems(orderItems.map(item =>
      item.productId === productId
        ? { ...item, discount, subtotal: item.quantity * item.unitPrice * (1 - discount / 100) }
        : item
    ));
  };

  const removeItemFromOrder = (productId: string) => {
    setOrderItems(orderItems.filter(item => item.productId !== productId));
  };

  const handleCreateOrder = () => {
    if (!selectedCustomer || orderItems.length === 0) {
      alert('Debe seleccionar un cliente y agregar productos al pedido');
      return;
    }

    const customer = customers.find(c => c.id === selectedCustomer);
    if (!customer) return;

    const subtotal = orderItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const discountAmount = orderItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice * item.discount / 100), 0);
    const customerDiscount = subtotal * (customer.discountPercentage / 100);
    const total = subtotal - discountAmount - customerDiscount;

    const newOrder: Order = {
      id: generateId(),
      customerId: customer.id,
      customerName: customer.name,
      items: orderItems,
      subtotal,
      discountAmount: discountAmount + customerDiscount,
      total,
      status: 'pending',
      createdAt: new Date().toISOString(),
      createdBy: 'Sistema',
    };

    const updatedOrders = [...orders, newOrder];
    OrderDAO.save(updatedOrders);
    setOrders(updatedOrders);

    setIsModalOpen(false);
    setSelectedCustomer('');
    setOrderItems([]);
    setProductSearch('');
    setIsAddingCustomer(false);
  };

  const handleAddNewCustomer = () => {
    const newCustomer: Customer = {
      id: generateId(),
      name: newCustomerForm.name,
      email: newCustomerForm.email,
      phone: newCustomerForm.phone,
      address: newCustomerForm.address,
      preferences: newCustomerForm.preferences,
      loyaltyPoints: 0,
      discountPercentage: parseFloat(newCustomerForm.discountPercentage),
      createdAt: new Date().toISOString(),
    };

    const updatedCustomers = [...customers, newCustomer];
    CustomerDAO.save(updatedCustomers);
    setCustomers(updatedCustomers);
    setSelectedCustomer(newCustomer.id);
    setIsAddingCustomer(false);
    setNewCustomerForm({
      name: '',
      email: '',
      phone: '',
      address: '',
      preferences: '',
      discountPercentage: '0',
    });
  };

  const updateOrderStatus = (orderId: string, status: 'completed' | 'cancelled') => {
    const updatedOrders = orders.map(order =>
      order.id === orderId ? { ...order, status } : order
    );
    OrderDAO.save(updatedOrders);
    setOrders(updatedOrders);
  };

  const filteredOrders = orders.filter(order =>
    order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(productSearch.toLowerCase()) &&
    p.stock > 0
  );

  const orderTotal = orderItems.reduce((sum, item) => sum + item.subtotal, 0);

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-[#0a0a0a]">Gestión de Pedidos</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-[#0a0a0a] text-white px-5 py-2.5 rounded-xl flex items-center gap-2 hover:bg-[#1a1a1a] transition-colors duration-200"
        >
          <Plus size={20} strokeWidth={1.5} />
          Nuevo Pedido
        </button>
      </div>

      <div className="mb-6 relative">
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#a3a3a3]" size={20} strokeWidth={1.5} />
        <input
          type="text"
          placeholder="Buscar pedidos por cliente o ID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-12 pr-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
        />
      </div>

      <div className="grid gap-4">
        {filteredOrders.map((order) => (
          <div key={order.id} className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-6 hover:border-[rgba(0,0,0,0.1)] hover:shadow-sm transition-all duration-200">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="flex items-center gap-2 text-lg font-medium text-[#0a0a0a] mb-2">
                  <ShoppingCart size={20} strokeWidth={1.5} />
                  Pedido #{order.id.slice(0, 8)}
                </h3>
                <p className="text-sm text-[#525252]">Cliente: {order.customerName}</p>
                <p className="text-sm text-[#737373]">Fecha: {new Date(order.createdAt).toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  order.status === 'pending' ? 'bg-[#fef3c7] text-[#f59e0b]' :
                  order.status === 'completed' ? 'bg-[#d1fae5] text-[#059669]' :
                  'bg-[#fee2e2] text-[#ef4444]'
                }`}>
                  {order.status === 'pending' ? 'Pendiente' :
                   order.status === 'completed' ? 'Completado' : 'Cancelado'}
                </span>
                {order.status === 'pending' && (
                  <>
                    <button
                      onClick={() => updateOrderStatus(order.id, 'completed')}
                      className="bg-[#10b981] text-white p-2 rounded-xl hover:bg-[#059669] transition-colors duration-200"
                      title="Completar"
                    >
                      <Check size={18} strokeWidth={1.5} />
                    </button>
                    <button
                      onClick={() => updateOrderStatus(order.id, 'cancelled')}
                      className="bg-[#ef4444] text-white p-2 rounded-xl hover:bg-[#dc2626] transition-colors duration-200"
                      title="Cancelar"
                    >
                      <X size={18} strokeWidth={1.5} />
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="border-t border-[rgba(0,0,0,0.06)] pt-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-[#737373] uppercase text-xs tracking-wide">
                    <th className="pb-2">Producto</th>
                    <th className="pb-2 text-right">Cantidad</th>
                    <th className="pb-2 text-right">Precio Unit.</th>
                    <th className="pb-2 text-right">Descuento</th>
                    <th className="pb-2 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item, index) => (
                    <tr key={index}>
                      <td className="py-2 text-[#0a0a0a]">{item.productName}</td>
                      <td className="py-2 text-right text-[#525252]">{item.quantity}</td>
                      <td className="py-2 text-right text-[#525252]">${item.unitPrice.toFixed(2)}</td>
                      <td className="py-2 text-right text-[#525252]">{item.discount}%</td>
                      <td className="py-2 text-right text-[#0a0a0a] font-medium">${item.subtotal.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-4 pt-4 border-t border-[rgba(0,0,0,0.06)] text-right">
                <p className="text-sm text-[#737373]">Subtotal: ${order.subtotal.toFixed(2)}</p>
                <p className="text-sm text-[#737373]">Descuentos: -${order.discountAmount.toFixed(2)}</p>
                <p className="text-lg font-semibold text-[#0a0a0a] mt-1">Total: ${order.total.toFixed(2)}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-lg">
            <div className="p-8">
              <h2 className="text-2xl font-semibold text-[#0a0a0a] mb-6">Nuevo Pedido</h2>

              <div className="mb-6">
                <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Cliente</label>
                {isAddingCustomer ? (
                  <div className="border border-[rgba(0,0,0,0.06)] rounded-2xl p-6 space-y-4 bg-[#fafafa]">
                    <h3 className="text-sm font-medium text-[#0a0a0a]">Registrar Nuevo Cliente</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Nombre"
                        value={newCustomerForm.name}
                        onChange={(e) => setNewCustomerForm({ ...newCustomerForm, name: e.target.value })}
                        className="px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl text-sm bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                      />
                      <input
                        type="email"
                        placeholder="Email"
                        value={newCustomerForm.email}
                        onChange={(e) => setNewCustomerForm({ ...newCustomerForm, email: e.target.value })}
                        className="px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl text-sm bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                      />
                      <input
                        type="tel"
                        placeholder="Teléfono"
                        value={newCustomerForm.phone}
                        onChange={(e) => setNewCustomerForm({ ...newCustomerForm, phone: e.target.value })}
                        className="px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl text-sm bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                      />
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
                        className="px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl text-sm bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
                      />
                      <input
                        type="number"
                        placeholder="Descuento %"
                        min="0"
                        max="100"
                        value={newCustomerForm.discountPercentage}
                        onChange={(e) => setNewCustomerForm({ ...newCustomerForm, discountPercentage: e.target.value })}
                        className="px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl text-sm bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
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
                      <option value="">Seleccione un cliente</option>
                      {customers.map((customer) => (
                        <option key={customer.id} value={customer.id}>
                          {customer.name} {customer.discountPercentage > 0 && `(${customer.discountPercentage}% descuento)`}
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
                        addItemToOrder(product);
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
                <h3 className="text-sm font-medium text-[#0a0a0a] mb-3">Productos en el Pedido</h3>
                {orderItems.length === 0 ? (
                  <p className="text-[#a3a3a3] text-sm py-8 text-center bg-[#fafafa] rounded-xl">No hay productos agregados</p>
                ) : (
                  <div className="border border-[rgba(0,0,0,0.06)] rounded-xl overflow-hidden">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left bg-[#fafafa] border-b border-[rgba(0,0,0,0.06)]">
                          <th className="px-4 py-3 text-xs text-[#737373] uppercase tracking-wide">Producto</th>
                          <th className="px-4 py-3 text-xs text-[#737373] uppercase tracking-wide text-right">Cantidad</th>
                          <th className="px-4 py-3 text-xs text-[#737373] uppercase tracking-wide text-right">Precio</th>
                          <th className="px-4 py-3 text-xs text-[#737373] uppercase tracking-wide text-right">Descuento</th>
                          <th className="px-4 py-3 text-xs text-[#737373] uppercase tracking-wide text-right">Subtotal</th>
                          <th className="px-4 py-3 text-xs text-[#737373] uppercase tracking-wide text-center">Eliminar</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orderItems.map((item) => (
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
                                onClick={() => removeItemFromOrder(item.productId)}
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
                Total: ${orderTotal.toFixed(2)}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleCreateOrder}
                  className="flex-1 bg-[#0a0a0a] text-white py-2.5 rounded-xl hover:bg-[#1a1a1a] font-medium transition-colors duration-200"
                >
                  Crear Pedido
                </button>
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    setSelectedCustomer('');
                    setOrderItems([]);
                    setProductSearch('');
                  }}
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
