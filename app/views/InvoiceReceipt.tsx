import { useState, useEffect } from 'react';
import { FileText, Download, Search, Printer } from 'lucide-react';
import { Sale, Invoice } from '../models';
import { SaleDAO, InvoiceDAO, generateId } from '../dao';

export function InvoiceReceipt() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [showInvoicePreview, setShowInvoicePreview] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setSales(SaleDAO.getAll());
    setInvoices(InvoiceDAO.getAll());
  };

  const generateInvoice = (sale: Sale) => {
    const existingInvoice = invoices.find(inv => inv.saleId === sale.id);
    if (existingInvoice) {
      setSelectedSale(sale);
      setShowInvoicePreview(true);
      return;
    }

    const newInvoice: Invoice = {
      id: generateId(),
      saleId: sale.id,
      customerId: sale.customerId,
      customerName: sale.customerName,
      items: sale.items,
      subtotal: sale.subtotal,
      discountAmount: sale.discountAmount,
      total: sale.total,
      createdAt: new Date().toISOString(),
    };

    const updatedInvoices = [...invoices, newInvoice];
    InvoiceDAO.save(updatedInvoices);
    setInvoices(updatedInvoices);
    setSelectedSale(sale);
    setShowInvoicePreview(true);
  };

  const printInvoice = () => {
    window.print();
  };

  const downloadInvoice = () => {
    if (!selectedSale) return;

    const invoice = invoices.find(inv => inv.saleId === selectedSale.id);
    if (!invoice) return;

    const content = generateInvoiceText(invoice, selectedSale);
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `factura-${invoice.id.slice(0, 8)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const generateInvoiceText = (invoice: Invoice, sale: Sale) => {
    let text = '========================================\n';
    text += '    FACTURA / RECIBO DE VENTA\n';
    text += '========================================\n\n';
    text += `Factura No: ${invoice.id.slice(0, 8)}\n`;
    text += `Fecha: ${new Date(invoice.createdAt).toLocaleString()}\n`;
    text += `Cliente: ${invoice.customerName}\n`;
    text += `Método de Pago: ${sale.paymentMethod}\n\n`;
    text += '----------------------------------------\n';
    text += 'PRODUCTOS\n';
    text += '----------------------------------------\n\n';

    invoice.items.forEach(item => {
      text += `${item.productName}\n`;
      text += `  Cantidad: ${item.quantity}\n`;
      text += `  Precio Unit: $${item.unitPrice.toFixed(2)}\n`;
      if (item.discount > 0) {
        text += `  Descuento: ${item.discount}%\n`;
      }
      text += `  Subtotal: $${item.subtotal.toFixed(2)}\n\n`;
    });

    text += '----------------------------------------\n';
    text += `Subtotal:        $${invoice.subtotal.toFixed(2)}\n`;
    text += `Descuentos:     -$${invoice.discountAmount.toFixed(2)}\n`;
    text += `TOTAL:           $${invoice.total.toFixed(2)}\n`;
    text += '========================================\n';
    text += '\n¡Gracias por su compra!\n';

    return text;
  };

  const filteredSales = sales.filter(sale =>
    sale.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sale.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold text-[#0a0a0a] mb-6">Facturas y Recibos</h1>

      <div className="mb-6 relative">
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#a3a3a3]" size={20} strokeWidth={1.5} />
        <input
          type="text"
          placeholder="Buscar ventas por cliente o ID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-12 pr-4 py-2.5 border border-[rgba(0,0,0,0.06)] rounded-xl bg-white text-[#0a0a0a] placeholder:text-[#a3a3a3] focus:outline-none focus:border-[rgba(0,0,0,0.1)] transition-colors duration-200"
        />
      </div>

      <div className="grid gap-4">
        {filteredSales.map((sale) => {
          const hasInvoice = invoices.some(inv => inv.saleId === sale.id);

          return (
            <div key={sale.id} className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] p-6 hover:border-[rgba(0,0,0,0.1)] hover:shadow-sm transition-all duration-200">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="flex items-center gap-2 mb-3 text-lg font-medium text-[#0a0a0a]">
                    <FileText size={20} strokeWidth={1.5} />
                    Venta #{sale.id.slice(0, 8)}
                  </h3>
                  <div className="text-sm text-[#525252] space-y-1">
                    <p className="text-[#0a0a0a]">Cliente: {sale.customerName}</p>
                    <p className="text-[#737373]">Fecha: {new Date(sale.createdAt).toLocaleString()}</p>
                    <p className="text-[#0a0a0a] font-medium">Total: ${sale.total.toFixed(2)}</p>
                    <p className="text-[#737373]">Método de pago: {sale.paymentMethod}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => generateInvoice(sale)}
                    className={`px-5 py-2.5 rounded-xl flex items-center gap-2 font-medium transition-colors duration-200 ${
                      hasInvoice
                        ? 'bg-[#10b981] hover:bg-[#059669] text-white'
                        : 'bg-[#0a0a0a] hover:bg-[#1a1a1a] text-white'
                    }`}
                  >
                    <FileText size={18} strokeWidth={1.5} />
                    {hasInvoice ? 'Ver Factura' : 'Generar Factura'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showInvoicePreview && selectedSale && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-lg">
            <div className="p-8" id="invoice-content">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h1 className="text-2xl font-semibold text-[#0a0a0a] mb-2">FACTURA</h1>
                  <p className="text-sm text-[#737373]">
                    No: {invoices.find(inv => inv.saleId === selectedSale.id)?.id.slice(0, 8)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-[#737373]">
                    Fecha: {new Date(selectedSale.createdAt).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-[#737373]">
                    Hora: {new Date(selectedSale.createdAt).toLocaleTimeString()}
                  </p>
                </div>
              </div>

              <div className="mb-8 p-6 bg-[#fafafa] rounded-2xl border border-[rgba(0,0,0,0.06)]">
                <h3 className="text-sm font-medium text-[#0a0a0a] mb-3">Datos del Cliente</h3>
                <p className="text-[#0a0a0a] font-medium">{selectedSale.customerName}</p>
                <p className="text-sm text-[#737373]">Método de pago: {selectedSale.paymentMethod}</p>
              </div>

              <div className="mb-8">
                <table className="w-full">
                  <thead className="bg-[#fafafa] border-b border-[rgba(0,0,0,0.06)]">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs text-[#737373] uppercase tracking-wide">Producto</th>
                      <th className="px-4 py-3 text-right text-xs text-[#737373] uppercase tracking-wide">Cantidad</th>
                      <th className="px-4 py-3 text-right text-xs text-[#737373] uppercase tracking-wide">Precio Unit.</th>
                      <th className="px-4 py-3 text-right text-xs text-[#737373] uppercase tracking-wide">Descuento</th>
                      <th className="px-4 py-3 text-right text-xs text-[#737373] uppercase tracking-wide">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedSale.items.map((item, index) => (
                      <tr key={index} className="border-b border-[rgba(0,0,0,0.06)] last:border-b-0">
                        <td className="px-4 py-3 text-[#0a0a0a]">{item.productName}</td>
                        <td className="px-4 py-3 text-right text-[#525252]">{item.quantity}</td>
                        <td className="px-4 py-3 text-right text-[#525252]">${item.unitPrice.toFixed(2)}</td>
                        <td className="px-4 py-3 text-right text-[#525252]">{item.discount}%</td>
                        <td className="px-4 py-3 text-right text-[#0a0a0a] font-medium">${item.subtotal.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end mb-8">
                <div className="w-80">
                  <div className="flex justify-between py-3 border-b border-[rgba(0,0,0,0.06)]">
                    <span className="text-[#737373]">Subtotal:</span>
                    <span className="text-[#0a0a0a] font-medium">${selectedSale.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between py-3 border-b border-[rgba(0,0,0,0.06)]">
                    <span className="text-[#737373]">Descuentos:</span>
                    <span className="text-[#ef4444] font-medium">-${selectedSale.discountAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between py-4 border-t-2 border-[#0a0a0a] mt-2">
                    <span className="text-lg font-semibold text-[#0a0a0a]">TOTAL:</span>
                    <span className="text-2xl font-bold text-[#0a0a0a]">${selectedSale.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="text-center text-sm text-[#737373] border-t border-[rgba(0,0,0,0.06)] pt-6">
                <p className="font-medium text-[#0a0a0a]">¡Gracias por su compra!</p>
                <p>Sistema de Gestión de Materiales de Construcción</p>
              </div>
            </div>

            <div className="flex gap-3 p-6 border-t border-[rgba(0,0,0,0.06)] bg-[#fafafa] rounded-b-3xl">
              <button
                onClick={printInvoice}
                className="flex-1 bg-[#0a0a0a] text-white py-2.5 rounded-xl hover:bg-[#1a1a1a] flex items-center justify-center gap-2 font-medium transition-colors duration-200"
              >
                <Printer size={18} strokeWidth={1.5} />
                Imprimir
              </button>
              <button
                onClick={downloadInvoice}
                className="flex-1 bg-[#10b981] text-white py-2.5 rounded-xl hover:bg-[#059669] flex items-center justify-center gap-2 font-medium transition-colors duration-200"
              >
                <Download size={18} strokeWidth={1.5} />
                Descargar
              </button>
              <button
                onClick={() => {
                  setShowInvoicePreview(false);
                  setSelectedSale(null);
                }}
                className="flex-1 bg-[#d4d4d4] text-[#525252] py-2.5 rounded-xl hover:bg-[#a3a3a3] font-medium transition-colors duration-200"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
