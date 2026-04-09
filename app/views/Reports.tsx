import { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Calendar, TrendingUp, DollarSign, Package, BarChart3 } from 'lucide-react';
import { Sale, Product } from '../models';
import { SaleDAO, ProductDAO } from '../dao';

export function Reports() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [reportPeriod, setReportPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('daily');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setSales(SaleDAO.getAll());
    setProducts(ProductDAO.getAll());
  };

  const filterSalesByPeriod = () => {
    const date = new Date(selectedDate);

    return sales.filter(sale => {
      const saleDate = new Date(sale.createdAt);

      switch (reportPeriod) {
        case 'daily':
          return saleDate.toDateString() === date.toDateString();

        case 'weekly':
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - date.getDay());
          const weekEnd = new Date(weekStart);
          weekEnd.setDate(weekStart.getDate() + 6);
          return saleDate >= weekStart && saleDate <= weekEnd;

        case 'monthly':
          return saleDate.getMonth() === date.getMonth() &&
                 saleDate.getFullYear() === date.getFullYear();

        case 'yearly':
          return saleDate.getFullYear() === date.getFullYear();

        default:
          return true;
      }
    });
  };

  const filteredSales = filterSalesByPeriod();

  const totalRevenue = filteredSales.reduce((sum, sale) => sum + sale.total, 0);
  const totalSales = filteredSales.length;
  const averageTicket = totalSales > 0 ? totalRevenue / totalSales : 0;
  const totalDiscount = filteredSales.reduce((sum, sale) => sum + sale.discountAmount, 0);

  const productSalesData = products.map(product => {
    const totalSold = filteredSales.reduce((sum, sale) => {
      const item = sale.items.find(i => i.productId === product.id);
      return sum + (item ? item.quantity : 0);
    }, 0);

    const revenue = filteredSales.reduce((sum, sale) => {
      const item = sale.items.find(i => i.productId === product.id);
      return sum + (item ? item.subtotal : 0);
    }, 0);

    return {
      name: product.name,
      quantity: totalSold,
      revenue: revenue,
    };
  }).filter(p => p.quantity > 0).sort((a, b) => b.revenue - a.revenue);

  const dailySalesData = (() => {
    if (reportPeriod === 'daily') {
      const hours = Array.from({ length: 24 }, (_, i) => i);
      return hours.map(hour => {
        const hourSales = filteredSales.filter(sale => {
          const saleHour = new Date(sale.createdAt).getHours();
          return saleHour === hour;
        });
        const total = hourSales.reduce((sum, sale) => sum + sale.total, 0);
        return {
          name: `${hour}:00`,
          ventas: hourSales.length,
          ingresos: total,
        };
      }).filter(d => d.ventas > 0 || d.ingresos > 0);
    }

    if (reportPeriod === 'weekly') {
      const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
      return days.map((day, index) => {
        const daySales = filteredSales.filter(sale => {
          return new Date(sale.createdAt).getDay() === index;
        });
        const total = daySales.reduce((sum, sale) => sum + sale.total, 0);
        return {
          name: day,
          ventas: daySales.length,
          ingresos: total,
        };
      });
    }

    if (reportPeriod === 'monthly') {
      const date = new Date(selectedDate);
      const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
      return Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
        const daySales = filteredSales.filter(sale => {
          const saleDate = new Date(sale.createdAt);
          return saleDate.getDate() === day;
        });
        const total = daySales.reduce((sum, sale) => sum + sale.total, 0);
        return {
          name: day.toString(),
          ventas: daySales.length,
          ingresos: total,
        };
      });
    }

    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    return months.map((month, index) => {
      const monthSales = filteredSales.filter(sale => {
        return new Date(sale.createdAt).getMonth() === index;
      });
      const total = monthSales.reduce((sum, sale) => sum + sale.total, 0);
      return {
        name: month,
        ventas: monthSales.length,
        ingresos: total,
      };
    });
  })();

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  // Si no hay ventas, mostrar mensaje
  if (sales.length === 0) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-semibold text-[#0a0a0a] mb-6">Reportes y Análisis</h1>
        <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-12 text-center">
          <div className="flex flex-col items-center gap-4">
            <BarChart3 size={64} className="text-[#d4d4d4]" strokeWidth={1.5} />
            <div>
              <h2 className="text-xl font-medium text-[#0a0a0a] mb-2">No hay datos disponibles</h2>
              <p className="text-[#737373]">Aún no se han registrado ventas en el sistema.</p>
              <p className="text-sm text-[#a3a3a3] mt-2">Registra algunas ventas para ver los reportes y análisis.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold text-[#0a0a0a] mb-6">Reportes y Análisis</h1>

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Período del Reporte</label>
          <select
            value={reportPeriod}
            onChange={(e) => setReportPeriod(e.target.value as any)}
            className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
          >
            <option value="daily">Diario</option>
            <option value="weekly">Semanal</option>
            <option value="monthly">Mensual</option>
            <option value="yearly">Anual</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-[#737373] uppercase tracking-wide mb-2">Fecha de Referencia</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full px-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-6 hover:border-[rgba(0,0,0,0.1)] hover:shadow-sm transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[#737373] uppercase tracking-wide mb-2">Ingresos Totales</p>
              <p className="text-3xl font-bold text-[#0a0a0a]">${totalRevenue.toFixed(2)}</p>
            </div>
            <div className="bg-[#10b981] p-3 rounded-2xl">
              <DollarSign className="text-white" size={24} strokeWidth={1.5} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-6 hover:border-[rgba(0,0,0,0.1)] hover:shadow-sm transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[#737373] uppercase tracking-wide mb-2">Total de Ventas</p>
              <p className="text-3xl font-bold text-[#0a0a0a]">{totalSales}</p>
            </div>
            <div className="bg-[#0a0a0a] p-3 rounded-2xl">
              <TrendingUp className="text-white" size={24} strokeWidth={1.5} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-6 hover:border-[rgba(0,0,0,0.1)] hover:shadow-sm transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[#737373] uppercase tracking-wide mb-2">Ticket Promedio</p>
              <p className="text-3xl font-bold text-[#0a0a0a]">${averageTicket.toFixed(2)}</p>
            </div>
            <div className="bg-[#7c3aed] p-3 rounded-2xl">
              <Calendar className="text-white" size={24} strokeWidth={1.5} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-6 hover:border-[rgba(0,0,0,0.1)] hover:shadow-sm transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[#737373] uppercase tracking-wide mb-2">Descuentos Aplicados</p>
              <p className="text-3xl font-bold text-[#0a0a0a]">${totalDiscount.toFixed(2)}</p>
            </div>
            <div className="bg-[#f59e0b] p-3 rounded-2xl">
              <Package className="text-white" size={24} strokeWidth={1.5} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-6 hover:border-[rgba(0,0,0,0.1)] hover:shadow-sm transition-all duration-200">
          <h2 className="text-lg font-medium text-[#0a0a0a] mb-4">Ventas e Ingresos</h2>
          {dailySalesData.length === 0 ? (
            <div className="h-[300px] flex items-center justify-center">
              <div className="text-center">
                <p className="text-[#737373]">No hay datos para este período</p>
                <p className="text-sm text-[#a3a3a3] mt-1">Selecciona otro período o fecha</p>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dailySalesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                <XAxis dataKey="name" tick={{ fill: '#737373', fontSize: 12 }} />
                <YAxis yAxisId="left" tick={{ fill: '#737373', fontSize: 12 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fill: '#737373', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid rgba(0,0,0,0.06)',
                    borderRadius: '12px',
                    padding: '8px 12px'
                  }}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Line yAxisId="left" type="monotone" dataKey="ventas" stroke="#0a0a0a" strokeWidth={2} name="Ventas" />
                <Line yAxisId="right" type="monotone" dataKey="ingresos" stroke="#10b981" strokeWidth={2} name="Ingresos ($)" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-6 hover:border-[rgba(0,0,0,0.1)] hover:shadow-sm transition-all duration-200">
          <h2 className="text-lg font-medium text-[#0a0a0a] mb-4">Productos Más Vendidos (Top 6)</h2>
          {productSalesData.length === 0 ? (
            <div className="h-[300px] flex items-center justify-center">
              <div className="text-center">
                <p className="text-[#737373]">No hay datos para este período</p>
                <p className="text-sm text-[#a3a3a3] mt-1">Selecciona otro período o fecha</p>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={productSalesData.slice(0, 6)}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => entry.name}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="revenue"
                >
                  {productSalesData.slice(0, 6).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => `$${value.toFixed(2)}`}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid rgba(0,0,0,0.06)',
                    borderRadius: '12px',
                    padding: '8px 12px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-6 mb-6 hover:border-[rgba(0,0,0,0.1)] hover:shadow-sm transition-all duration-200">
        <h2 className="text-lg font-medium text-[#0a0a0a] mb-4">Análisis Detallado por Producto</h2>
        {productSalesData.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-[#737373]">No hay productos vendidos en este período</p>
            <p className="text-sm text-[#a3a3a3] mt-1">Selecciona otro período o fecha</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#fafafa] border-b border-[rgba(0,0,0,0.06)]">
                <tr>
                  <th className="px-4 py-3 text-left text-xs text-[#737373] uppercase tracking-wide">Producto</th>
                  <th className="px-4 py-3 text-right text-xs text-[#737373] uppercase tracking-wide">Cantidad Vendida</th>
                  <th className="px-4 py-3 text-right text-xs text-[#737373] uppercase tracking-wide">Ingresos</th>
                  <th className="px-4 py-3 text-right text-xs text-[#737373] uppercase tracking-wide">Precio Promedio</th>
                  <th className="px-4 py-3 text-right text-xs text-[#737373] uppercase tracking-wide">% del Total</th>
                </tr>
              </thead>
              <tbody>
                {productSalesData.map((product, index) => (
                  <tr key={index} className="border-b border-[rgba(0,0,0,0.06)] last:border-b-0">
                    <td className="px-4 py-3 text-[#0a0a0a] font-medium">{product.name}</td>
                    <td className="px-4 py-3 text-right text-[#525252]">{product.quantity}</td>
                    <td className="px-4 py-3 text-right text-[#0a0a0a] font-medium">${product.revenue.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right text-[#525252]">
                      ${(product.revenue / product.quantity).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right text-[#0a0a0a] font-medium">
                      {((product.revenue / totalRevenue) * 100).toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-6 hover:border-[rgba(0,0,0,0.1)] hover:shadow-sm transition-all duration-200">
        <h2 className="text-lg font-medium text-[#0a0a0a] mb-6">Resumen del Período</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div>
            <h3 className="mb-4 text-xs text-[#737373] uppercase tracking-wide">Información de Ventas</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex justify-between items-center">
                <span className="text-[#737373]">Ventas Totales:</span>
                <span className="text-[#0a0a0a] font-medium">{totalSales}</span>
              </li>
              <li className="flex justify-between items-center">
                <span className="text-[#737373]">Ingresos Brutos:</span>
                <span className="text-[#0a0a0a] font-medium">${(totalRevenue + totalDiscount).toFixed(2)}</span>
              </li>
              <li className="flex justify-between items-center">
                <span className="text-[#737373]">Descuentos:</span>
                <span className="text-[#ef4444] font-medium">-${totalDiscount.toFixed(2)}</span>
              </li>
              <li className="flex justify-between items-center pt-3 border-t border-[rgba(0,0,0,0.06)]">
                <span className="text-[#0a0a0a] font-medium">Ingresos Netos:</span>
                <span className="text-[#0a0a0a] font-semibold">${totalRevenue.toFixed(2)}</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-xs text-[#737373] uppercase tracking-wide">Productos</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex justify-between items-center">
                <span className="text-[#737373]">Productos Vendidos:</span>
                <span className="text-[#0a0a0a] font-medium">{productSalesData.length}</span>
              </li>
              <li className="flex justify-between items-center">
                <span className="text-[#737373]">Unidades Totales:</span>
                <span className="text-[#0a0a0a] font-medium">{productSalesData.reduce((sum, p) => sum + p.quantity, 0)}</span>
              </li>
              <li className="flex justify-between items-center">
                <span className="text-[#737373]">Producto Más Vendido:</span>
                <span className="text-[#0a0a0a] font-medium">{productSalesData[0]?.name || 'N/A'}</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-xs text-[#737373] uppercase tracking-wide">Promedios</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex justify-between items-center">
                <span className="text-[#737373]">Ticket Promedio:</span>
                <span className="text-[#0a0a0a] font-medium">${averageTicket.toFixed(2)}</span>
              </li>
              <li className="flex justify-between items-center">
                <span className="text-[#737373]">Descuento Promedio:</span>
                <span className="text-[#0a0a0a] font-medium">${(totalSales > 0 ? totalDiscount / totalSales : 0).toFixed(2)}</span>
              </li>
              <li className="flex justify-between items-center">
                <span className="text-[#737373]">Items por Venta:</span>
                <span className="text-[#0a0a0a] font-medium">
                  {totalSales > 0
                    ? (filteredSales.reduce((sum, s) => sum + s.items.length, 0) / totalSales).toFixed(1)
                    : 0
                  }
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
