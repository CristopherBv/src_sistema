import { Purchase } from '../models';

const STORAGE_KEY = 'construction_purchases';

export const PurchaseDAO = {
  getAll(): Purchase[] {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  getById(id: string): Purchase | undefined {
    const purchases = this.getAll();
    return purchases.find(p => p.id === id);
  },

  save(purchases: Purchase[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(purchases));
  },

  create(purchase: Purchase): Purchase {
    const purchases = this.getAll();
    purchases.push(purchase);
    this.save(purchases);
    return purchase;
  },

  update(id: string, updatedPurchase: Partial<Purchase>): Purchase | null {
    const purchases = this.getAll();
    const index = purchases.findIndex(p => p.id === id);
    if (index === -1) return null;

    purchases[index] = { ...purchases[index], ...updatedPurchase };
    this.save(purchases);
    return purchases[index];
  },

  delete(id: string): boolean {
    const purchases = this.getAll();
    const filtered = purchases.filter(p => p.id !== id);
    if (filtered.length === purchases.length) return false;

    this.save(filtered);
    return true;
  },

  findBySupplier(supplierId: string): Purchase[] {
    return this.getAll().filter(p => p.supplierId === supplierId);
  }
};
