import { useState, useEffect } from 'react';
import { Search, Receipt, ShoppingCart, TruckIcon } from 'lucide-react';
import { Sale, Order } from '../models';
import { SaleDAO, OrderDAO } from '../dao';

type ViewType = 'sales' | 'orders';

export function SalesHistory() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeView, setActiveView] = useState<ViewType>('sales');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setSales(SaleDAO.getAll());
    setOrders(OrderDAO.getAll());
  };

  const filteredSales = sales.filter(s =>
    s.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredOrders = orders.filter(o =>
    o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold text-[#0a0a0a] mb-6">Historial de Ventas</h1>

      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setActiveView('sales')}
          className={`px-6 py-2.5 rounded-xl font-medium transition-all duration-200 ${
            activeView === 'sales' ? 'bg-[#0a0a0a] text-white' : 'bg-[#d4d4d4] text-[#525252] hover:bg-[#a3a3a3]'
          }`}
        >
          <div className="flex items-center gap-2">
            <Receipt size={20} strokeWidth={1.5} />
            Ventas
          </div>
        </button>
        <button
          onClick={() => setActiveView('orders')}
          className={`px-6 py-2.5 rounded-xl font-medium transition-all duration-200 ${
            activeView === 'orders' ? 'bg-[#0a0a0a] text-white' : 'bg-[#d4d4d4] text-[#525252] hover:bg-[#a3a3a3]'
          }`}
        >
          <div className="flex items-center gap-2">
            <ShoppingCart size={20} strokeWidth={1.5} />
            Pedidos
          </div>
        </button>
      </div>

      <div className="mb-6 relative">
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#a3a3a3]" size={20} strokeWidth={1.5} />
        <input
          type="text"
          placeholder={`Buscar ${activeView === 'sales' ? 'ventas' : 'pedidos'}...`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-12 pr-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
        />
      </div>

      {activeView === 'sales' ? (
        <div className="grid gap-4">
          {filteredSales.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-12 text-center">
              <Receipt size={64} className="text-[#d4d4d4] mx-auto mb-4" strokeWidth={1.5} />
              <h2 className="text-xl font-medium text-[#0a0a0a] mb-2">No hay ventas registradas</h2>
              <p className="text-[#737373]">Las ventas aparecerán aquí una vez que se registren</p>
            </div>
          ) : (
            filteredSales.map((sale) => (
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
            ))
          )}
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredOrders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-12 text-center">
              <ShoppingCart size={64} className="text-[#d4d4d4] mx-auto mb-4" strokeWidth={1.5} />
              <h2 className="text-xl font-medium text-[#0a0a0a] mb-2">No hay pedidos registrados</h2>
              <p className="text-[#737373]">Los pedidos aparecerán aquí una vez que se registren</p>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-6 hover:border-[rgba(0,0,0,0.1)] hover:shadow-sm transition-all duration-200">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="flex items-center gap-2 text-lg font-medium text-[#0a0a0a] mb-2">
                      <ShoppingCart size={20} strokeWidth={1.5} />
                      Pedido #{order.id.slice(0, 8)}
                    </h3>
                    <p className="text-sm text-[#525252]">Cliente: {order.customerName}</p>
                    {order.deliveryMethod && (
                      <p className="text-sm text-[#737373] flex items-center gap-1">
                        <TruckIcon size={16} strokeWidth={1.5} />
                        Entrega: {order.deliveryMethod}
                      </p>
                    )}
                    <p className="text-sm text-[#737373]">Fecha: {new Date(order.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <p className="text-2xl font-semibold text-[#0a0a0a]">${order.total.toFixed(2)}</p>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      order.status === 'pending' ? 'bg-[#fef3c7] text-[#f59e0b]' :
                      order.status === 'completed' ? 'bg-[#d1fae5] text-[#059669]' :
                      order.status === 'dispatched' ? 'bg-[#dbeafe] text-[#3b82f6]' :
                      'bg-[#fee2e2] text-[#ef4444]'
                    }`}>
                      {order.status === 'pending' ? 'Pendiente' :
                       order.status === 'completed' ? 'Completado' :
                       order.status === 'dispatched' ? 'Despachado' : 'Cancelado'}
                    </span>
                  </div>
                </div>
                <div className="border-t border-[rgba(0,0,0,0.06)] pt-4">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-[#737373] uppercase tracking-wide">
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
            ))
          )}
        </div>
      )}
    </div>
  );
}
