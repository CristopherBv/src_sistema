import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Package, TruckIcon, Search, CheckCircle, AlertCircle, X, FileText } from 'lucide-react';
import { Order, Purchase, Product, OrderItem } from '../models';
import { OrderDAO, PurchaseDAO, ProductDAO, InventoryMovementDAO, generateId } from '../dao';

type TabType = 'dispatch' | 'receiving';

interface ReceivedItem extends OrderItem {
  receivedQuantity: number;
  isComplete: boolean;
}

export function WarehouseView() {
  const [activeTab, setActiveTab] = useState<TabType>('dispatch');
  const [searchId, setSearchId] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);
  const [receivedItems, setReceivedItems] = useState<ReceivedItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [pendingOrders, setPendingOrders] = useState<Order[]>([]);
  const [pendingPurchases, setPendingPurchases] = useState<Purchase[]>([]);

  useEffect(() => {
    loadPendingItems();
  }, [activeTab]);

  const loadPendingItems = () => {
    if (activeTab === 'dispatch') {
      const orders = OrderDAO.getAll();
      const pending = orders.filter(o => o.status === 'completed' || o.status === 'pending');
      setPendingOrders(pending);
    } else {
      const purchases = PurchaseDAO.getAll();
      const pending = purchases.filter(p => p.status === 'pending');
      setPendingPurchases(pending);
    }
  };

  const handleSearchDispatch = () => {
    const orders = OrderDAO.getAll();
    const order = orders.find(o => o.id === searchId || o.id.includes(searchId));

    if (order && (order.status === 'completed' || order.status === 'pending')) {
      setSelectedOrder(order);
    } else {
      alert('Pedido no encontrado o ya despachado');
      setSelectedOrder(null);
    }
  };

  const handleConfirmDispatch = () => {
    if (!selectedOrder) return;

    setIsProcessing(true);

    const products = ProductDAO.getAll();
    const movements = InventoryMovementDAO.getAll();

    selectedOrder.items.forEach(item => {
      const product = products.find(p => p.id === item.productId);
      if (product) {
        product.stock -= item.quantity;
        product.updatedAt = new Date().toISOString();
      }

      movements.push({
        id: generateId(),
        productId: item.productId,
        productName: item.productName,
        quantity: -item.quantity,
        type: 'sale',
        reference: `Despacho: ${selectedOrder.id}`,
        createdAt: new Date().toISOString(),
      });
    });

    ProductDAO.save(products);
    InventoryMovementDAO.save(movements);

    const orders = OrderDAO.getAll();
    const updatedOrders = orders.map(o =>
      o.id === selectedOrder.id
        ? {
            ...o,
            status: 'dispatched' as const,
            dispatchedAt: new Date().toISOString(),
            dispatchedBy: 'Almacenista',
          }
        : o
    );
    OrderDAO.save(updatedOrders);

    setTimeout(() => {
      setIsProcessing(false);
      alert('✅ Entrega confirmada y stock actualizado');
      setSelectedOrder(null);
      setSearchId('');
      loadPendingItems();
    }, 800);
  };

  const handleSearchReceiving = () => {
    const purchases = PurchaseDAO.getAll();
    const purchase = purchases.find(p => p.id === searchId || p.id.includes(searchId));

    if (purchase && purchase.status === 'pending') {
      setSelectedPurchase(purchase);
      setReceivedItems(
        purchase.items.map(item => ({
          ...item,
          receivedQuantity: item.quantity,
          isComplete: true,
        }))
      );
    } else {
      alert('Orden de compra no encontrada o ya recibida');
      setSelectedPurchase(null);
    }
  };

  const handleUpdateReceivedQuantity = (index: number, value: number) => {
    const updated = [...receivedItems];
    updated[index].receivedQuantity = value;
    updated[index].isComplete = value === updated[index].quantity;
    setReceivedItems(updated);
  };

  const handleToggleComplete = (index: number) => {
    const updated = [...receivedItems];
    updated[index].isComplete = !updated[index].isComplete;
    if (updated[index].isComplete) {
      updated[index].receivedQuantity = updated[index].quantity;
    }
    setReceivedItems(updated);
  };

  const handleConfirmReceiving = () => {
    if (!selectedPurchase) return;

    setIsProcessing(true);

    const products = ProductDAO.getAll();
    const movements = InventoryMovementDAO.getAll();
    const discrepancies: string[] = [];

    receivedItems.forEach((item, index) => {
      const product = products.find(p => p.id === item.productId);
      const actualReceived = item.isComplete ? item.quantity : item.receivedQuantity;

      if (product) {
        product.stock += actualReceived;
        product.updatedAt = new Date().toISOString();
      }

      movements.push({
        id: generateId(),
        productId: item.productId,
        productName: item.productName,
        quantity: actualReceived,
        type: 'purchase',
        reference: `Recepción: ${selectedPurchase.id}`,
        createdAt: new Date().toISOString(),
      });

      if (actualReceived < item.quantity) {
        discrepancies.push(
          `${item.productName}: Esperado ${item.quantity} ${item.unitPrice}, Recibido ${actualReceived}`
        );
      }
    });

    ProductDAO.save(products);
    InventoryMovementDAO.save(movements);

    const purchases = PurchaseDAO.getAll();
    const hasDiscrepancies = discrepancies.length > 0;
    const updatedPurchases = purchases.map(p =>
      p.id === selectedPurchase.id
        ? {
            ...p,
            status: (hasDiscrepancies ? 'partial' : 'received') as const,
            receivedAt: new Date().toISOString(),
            receivedBy: 'Almacenista',
            discrepancies: discrepancies.join('\n'),
          }
        : p
    );
    PurchaseDAO.save(updatedPurchases);

    setTimeout(() => {
      setIsProcessing(false);

      if (hasDiscrepancies) {
        alert(
          `⚠️ Recepción completada con discrepancias:\n\n${discrepancies.join('\n')}\n\nSe ha notificado al Gerente.`
        );
      } else {
        alert('✅ Recepción completada. Todo recibido correctamente.');
      }

      setSelectedPurchase(null);
      setReceivedItems([]);
      setSearchId('');
      loadPendingItems();
    }, 800);
  };

  return (
    <div className="p-8 min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-[#0a0a0a] mb-2">Control de Almacén</h1>
        <p className="text-sm text-[#737373] mb-8">Gestión de entradas y salidas de inventario</p>
      </motion.div>

      <div className="flex gap-2 mb-8">
        <button
          onClick={() => {
            setActiveTab('dispatch');
            setSearchId('');
            setSelectedOrder(null);
            setSelectedPurchase(null);
          }}
          className={`px-6 py-3 rounded-xl text-sm transition-all duration-200 ${
            activeTab === 'dispatch'
              ? 'bg-[#0a0a0a] text-white shadow-sm'
              : 'bg-white border border-[rgba(0,0,0,0.06)] text-[#525252] hover:bg-[#f9f9f9]'
          }`}
        >
          <div className="flex items-center gap-2">
            <TruckIcon size={18} strokeWidth={1.5} />
            Salidas (Despacho)
          </div>
        </button>
        <button
          onClick={() => {
            setActiveTab('receiving');
            setSearchId('');
            setSelectedOrder(null);
            setSelectedPurchase(null);
          }}
          className={`px-6 py-3 rounded-xl text-sm transition-all duration-200 ${
            activeTab === 'receiving'
              ? 'bg-[#0a0a0a] text-white shadow-sm'
              : 'bg-white border border-[rgba(0,0,0,0.06)] text-[#525252] hover:bg-[#f9f9f9]'
          }`}
        >
          <div className="flex items-center gap-2">
            <Package size={18} strokeWidth={1.5} />
            Entradas (Recepción)
          </div>
        </button>
      </div>

      {activeTab === 'dispatch' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-8 mb-6">
            <h2 className="text-[#0a0a0a] mb-4">Buscar Pedido para Despacho</h2>
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#a3a3a3]" size={18} strokeWidth={1.5} />
                <input
                  type="text"
                  placeholder="Ingresa el ID del pedido..."
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearchDispatch()}
                  className="w-full pl-10 pr-4 py-3 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white focus:outline-none focus:border-[rgba(0,0,0,0.15)] transition-colors duration-200"
                />
              </div>
              <button
                onClick={handleSearchDispatch}
                className="px-6 py-3 bg-[#0a0a0a] text-white rounded-xl hover:bg-[#1a1a1a] transition-colors duration-200"
              >
                Buscar
              </button>
            </div>
          </div>

          {!selectedOrder && pendingOrders.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-8 mb-6"
            >
              <h3 className="text-[#0a0a0a] mb-4 flex items-center gap-2">
                <FileText size={20} strokeWidth={1.5} />
                Pedidos Pendientes de Despacho ({pendingOrders.length})
              </h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {pendingOrders.map((order) => (
                  <div
                    key={order.id}
                    onClick={() => {
                      setSearchId(order.id);
                      setSelectedOrder(order);
                    }}
                    className="p-4 bg-[#fafafa] rounded-xl hover:bg-[#f0f0f0] cursor-pointer transition-colors duration-200 border border-transparent hover:border-[rgba(0,0,0,0.06)]"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-[#0a0a0a] font-medium">#{order.id.slice(0, 8)}</p>
                        <p className="text-sm text-[#737373]">{order.customerName}</p>
                        <p className="text-xs text-[#a3a3a3] mt-1">{order.items.length} productos</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[#0a0a0a] font-medium">${order.total.toFixed(2)}</p>
                        <span className={`inline-block px-2 py-1 rounded-full text-xs mt-1 ${
                          order.status === 'pending' ? 'bg-[#fef3c7] text-[#f59e0b]' : 'bg-[#d1fae5] text-[#059669]'
                        }`}>
                          {order.status === 'pending' ? 'Pendiente' : 'Listo'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {selectedOrder && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-8"
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl text-[#0a0a0a] mb-2">Pedido #{selectedOrder.id.slice(0, 8)}</h3>
                  <p className="text-sm text-[#737373]">Cliente: {selectedOrder.customerName}</p>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-[#737373] hover:text-[#0a0a0a] transition-colors"
                >
                  <X size={20} strokeWidth={1.5} />
                </button>
              </div>

              <div className="space-y-3 mb-6">
                {selectedOrder.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-center p-4 bg-[#fafafa] rounded-xl">
                    <div>
                      <p className="text-[#0a0a0a]">{item.productName}</p>
                      <p className="text-sm text-[#737373]">Cantidad: {item.quantity}</p>
                    </div>
                    <p className="text-[#0a0a0a]">${item.subtotal.toFixed(2)}</p>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center pt-6 border-t border-[rgba(0,0,0,0.06)] mb-6">
                <span className="text-[#0a0a0a]">Total del Pedido</span>
                <span className="text-2xl text-[#0a0a0a] tracking-tight">${selectedOrder.total.toFixed(2)}</span>
              </div>

              <button
                onClick={handleConfirmDispatch}
                disabled={isProcessing}
                className="w-full py-3 bg-[#0a0a0a] text-white rounded-xl hover:bg-[#1a1a1a] transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isProcessing ? (
                  <>Procesando...</>
                ) : (
                  <>
                    <CheckCircle size={20} strokeWidth={1.5} />
                    Confirmar Entrega
                  </>
                )}
              </button>
            </motion.div>
          )}
        </motion.div>
      )}

      {activeTab === 'receiving' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-8 mb-6">
            <h2 className="text-[#0a0a0a] mb-4">Buscar Orden de Compra</h2>
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#a3a3a3]" size={18} strokeWidth={1.5} />
                <input
                  type="text"
                  placeholder="Ingresa el ID de la orden de compra..."
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearchReceiving()}
                  className="w-full pl-10 pr-4 py-3 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white focus:outline-none focus:border-[rgba(0,0,0,0.15)] transition-colors duration-200"
                />
              </div>
              <button
                onClick={handleSearchReceiving}
                className="px-6 py-3 bg-[#0a0a0a] text-white rounded-xl hover:bg-[#1a1a1a] transition-colors duration-200"
              >
                Buscar
              </button>
            </div>
          </div>

          {!selectedPurchase && pendingPurchases.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-8 mb-6"
            >
              <h3 className="text-[#0a0a0a] mb-4 flex items-center gap-2">
                <FileText size={20} strokeWidth={1.5} />
                Órdenes Pendientes de Recepción ({pendingPurchases.length})
              </h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {pendingPurchases.map((purchase) => (
                  <div
                    key={purchase.id}
                    onClick={() => {
                      setSearchId(purchase.id);
                      setSelectedPurchase(purchase);
                      setReceivedItems(
                        purchase.items.map(item => ({
                          ...item,
                          receivedQuantity: item.quantity,
                          isComplete: true,
                        }))
                      );
                    }}
                    className="p-4 bg-[#fafafa] rounded-xl hover:bg-[#f0f0f0] cursor-pointer transition-colors duration-200 border border-transparent hover:border-[rgba(0,0,0,0.06)]"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-[#0a0a0a] font-medium">#{purchase.id.slice(0, 8)}</p>
                        <p className="text-sm text-[#737373]">{purchase.supplierName}</p>
                        <p className="text-xs text-[#a3a3a3] mt-1">{purchase.items.length} productos</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[#0a0a0a] font-medium">${purchase.total.toFixed(2)}</p>
                        <span className="inline-block px-2 py-1 rounded-full text-xs mt-1 bg-[#fef3c7] text-[#f59e0b]">
                          Pendiente
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {selectedPurchase && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-8"
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl text-[#0a0a0a] mb-2">Orden #{selectedPurchase.id.slice(0, 8)}</h3>
                  <p className="text-sm text-[#737373]">Proveedor: {selectedPurchase.supplierName}</p>
                </div>
                <button
                  onClick={() => {
                    setSelectedPurchase(null);
                    setReceivedItems([]);
                  }}
                  className="text-[#737373] hover:text-[#0a0a0a] transition-colors"
                >
                  <X size={20} strokeWidth={1.5} />
                </button>
              </div>

              <div className="space-y-3 mb-6">
                {receivedItems.map((item, index) => (
                  <div key={index} className="p-4 bg-[#fafafa] rounded-xl">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <p className="text-[#0a0a0a] mb-1">{item.productName}</p>
                        <p className="text-sm text-[#737373]">Cantidad esperada: {item.quantity}</p>
                      </div>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.isComplete}
                          onChange={() => handleToggleComplete(index)}
                          className="w-5 h-5 rounded border-[rgba(0,0,0,0.15)] cursor-pointer"
                        />
                        <span className="text-sm text-[#525252]">Completo</span>
                      </label>
                    </div>

                    {!item.isComplete && (
                      <div className="flex items-center gap-3">
                        <label className="text-sm text-[#737373]">Cantidad recibida:</label>
                        <input
                          type="number"
                          min="0"
                          max={item.quantity}
                          value={item.receivedQuantity}
                          onChange={(e) => handleUpdateReceivedQuantity(index, parseInt(e.target.value) || 0)}
                          className="px-3 py-2 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white focus:outline-none focus:border-[rgba(0,0,0,0.15)] w-24"
                        />
                        {item.receivedQuantity < item.quantity && (
                          <span className="flex items-center gap-1 text-xs text-[#f59e0b]">
                            <AlertCircle size={14} strokeWidth={1.5} />
                            Faltante: {item.quantity - item.receivedQuantity}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <button
                onClick={handleConfirmReceiving}
                disabled={isProcessing}
                className="w-full py-3 bg-[#0a0a0a] text-white rounded-xl hover:bg-[#1a1a1a] transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isProcessing ? (
                  <>Procesando...</>
                ) : (
                  <>
                    <CheckCircle size={20} strokeWidth={1.5} />
                    Confirmar Recepción
                  </>
                )}
              </button>
            </motion.div>
          )}
        </motion.div>
      )}
    </div>
  );
}
