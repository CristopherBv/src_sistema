import { Sale } from '../models';

const STORAGE_KEY = 'construction_sales';

export const SaleDAO = {
  getAll(): Sale[] {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  getById(id: string): Sale | undefined {
    const sales = this.getAll();
    return sales.find(s => s.id === id);
  },

  save(sales: Sale[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sales));
  },

  create(sale: Sale): Sale {
    const sales = this.getAll();
    sales.push(sale);
    this.save(sales);
    return sale;
  },

  update(id: string, updatedSale: Partial<Sale>): Sale | null {
    const sales = this.getAll();
    const index = sales.findIndex(s => s.id === id);
    if (index === -1) return null;

    sales[index] = { ...sales[index], ...updatedSale };
    this.save(sales);
    return sales[index];
  },

  delete(id: string): boolean {
    const sales = this.getAll();
    const filtered = sales.filter(s => s.id !== id);
    if (filtered.length === sales.length) return false;

    this.save(filtered);
    return true;
  },

  findByCustomer(customerId: string): Sale[] {
    return this.getAll().filter(s => s.customerId === customerId);
  },

  findByDateRange(startDate: string, endDate: string): Sale[] {
    return this.getAll().filter(s =>
      s.createdAt >= startDate && s.createdAt <= endDate
    );
  },

  getTotalRevenue(): number {
    return this.getAll().reduce((sum, sale) => sum + sale.total, 0);
  }
};
