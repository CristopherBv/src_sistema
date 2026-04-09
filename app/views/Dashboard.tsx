import { useState, useEffect } from 'react';
import { Package, TrendingUp, Users, AlertCircle, DollarSign, ShoppingCart } from 'lucide-react';
import { motion } from 'motion/react';
import { ProductDAO, CustomerDAO, OrderDAO, SaleDAO } from '../dao';

export function Dashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStockProducts: 0,
    totalCustomers: 0,
    todaySales: 0,
    todayRevenue: 0,
    pendingOrders: 0,
  });

  useEffect(() => {
    const products = ProductDAO.getAll();
    const customers = CustomerDAO.getAll();
    const orders = OrderDAO.getAll();
    const sales = SaleDAO.getAll();

    const today = new Date().toISOString().split('T')[0];
    const todaySales = sales.filter(sale => sale.createdAt.startsWith(today));
    const todayRevenue = todaySales.reduce((sum, sale) => sum + sale.total, 0);

    setStats({
      totalProducts: products.length,
      lowStockProducts: products.filter(p => p.stock <= p.minStock).length,
      totalCustomers: customers.length,
      todaySales: todaySales.length,
      todayRevenue,
      pendingOrders: orders.filter(o => o.status === 'pending').length,
    });
  }, []);

  const statCards = [
    {
      title: 'Productos Totales',
      value: stats.totalProducts,
      icon: Package,
      color: 'bg-[#0a0a0a]',
    },
    {
      title: 'Productos Bajo Stock',
      value: stats.lowStockProducts,
      icon: AlertCircle,
      color: 'bg-[#ef4444]',
    },
    {
      title: 'Clientes',
      value: stats.totalCustomers,
      icon: Users,
      color: 'bg-[#0a0a0a]',
    },
    {
      title: 'Ventas Hoy',
      value: stats.todaySales,
      icon: TrendingUp,
      color: 'bg-[#0a0a0a]',
    },
    {
      title: 'Ingresos Hoy',
      value: `$${stats.todayRevenue.toFixed(2)}`,
      icon: DollarSign,
      color: 'bg-[#0a0a0a]',
    },
    {
      title: 'Pedidos Pendientes',
      value: stats.pendingOrders,
      icon: ShoppingCart,
      color: 'bg-[#0a0a0a]',
    },
  ];

  return (
    <div className="p-8">
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="mb-8 text-[#0a0a0a]"
      >
        Panel Principal
      </motion.h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: index * 0.05,
                ease: [0.16, 1, 0.3, 1]
              }}
              whileHover={{ y: -2 }}
              className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-6 hover:shadow-sm hover:border-[rgba(0,0,0,0.1)] transition-all duration-200"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-xs text-[#737373] mb-2 uppercase tracking-wide">{card.title}</p>
                  <motion.p
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    transition={{
                      duration: 0.4,
                      delay: index * 0.05 + 0.2,
                      ease: [0.16, 1, 0.3, 1]
                    }}
                    className="text-3xl text-[#0a0a0a] tracking-tight"
                  >
                    {card.value}
                  </motion.p>
                </div>
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.05 + 0.15,
                    ease: [0.16, 1, 0.3, 1]
                  }}
                  className={`${card.color} p-2.5 rounded-xl`}
                >
                  <Icon className="text-white" size={20} strokeWidth={1.5} />
                </motion.div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.4,
          delay: 0.3,
          ease: [0.16, 1, 0.3, 1]
        }}
        className="mt-8 bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-8"
      >
        <h2 className="mb-4 text-[#0a0a0a]">Bienvenido al Sistema de Gestión de Materiales de Construcción</h2>
        <p className="text-[#525252] mb-6 leading-relaxed">
          Este sistema le permite gestionar productos, pedidos, inventario, ventas, clientes y generar reportes detallados.
        </p>
        <ul className="space-y-3 text-[#525252]">
          {[
            'Gestione su catálogo de productos con precios y disponibilidad',
            'Registre pedidos y ventas de manera rápida y eficiente',
            'Controle el inventario y reciba alertas de stock bajo',
            'Administre clientes y proveedores con programas de lealtad',
            'Genere facturas y recibos detallados',
            'Aplique descuentos y promociones automáticas',
            'Consulte reportes de ventas y análisis financieros'
          ].map((item, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.3,
                delay: 0.4 + i * 0.05,
                ease: [0.16, 1, 0.3, 1]
              }}
              className="flex items-start gap-3"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#0a0a0a] mt-2 flex-shrink-0"></span>
              <span>{item}</span>
            </motion.li>
          ))}
        </ul>
      </motion.div>
    </div>
  );
}
