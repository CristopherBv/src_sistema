import { Invoice } from '../models';

const STORAGE_KEY = 'construction_invoices';

export const InvoiceDAO = {
  getAll(): Invoice[] {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  getById(id: string): Invoice | undefined {
    const invoices = this.getAll();
    return invoices.find(i => i.id === id);
  },

  save(invoices: Invoice[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));
  },

  create(invoice: Invoice): Invoice {
    const invoices = this.getAll();
    invoices.push(invoice);
    this.save(invoices);
    return invoice;
  },

  update(id: string, updatedInvoice: Partial<Invoice>): Invoice | null {
    const invoices = this.getAll();
    const index = invoices.findIndex(i => i.id === id);
    if (index === -1) return null;

    invoices[index] = { ...invoices[index], ...updatedInvoice };
    this.save(invoices);
    return invoices[index];
  },

  delete(id: string): boolean {
    const invoices = this.getAll();
    const filtered = invoices.filter(i => i.id !== id);
    if (filtered.length === invoices.length) return false;

    this.save(filtered);
    return true;
  },

  findByCustomer(customerId: string): Invoice[] {
    return this.getAll().filter(i => i.customerId === customerId);
  },

  findBySale(saleId: string): Invoice | undefined {
    return this.getAll().find(i => i.saleId === saleId);
  }
};
