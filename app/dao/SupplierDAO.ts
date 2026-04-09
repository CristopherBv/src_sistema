import { Supplier } from '../models';

const STORAGE_KEY = 'construction_suppliers';

export const SupplierDAO = {
  getAll(): Supplier[] {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  getById(id: string): Supplier | undefined {
    const suppliers = this.getAll();
    return suppliers.find(s => s.id === id);
  },

  save(suppliers: Supplier[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(suppliers));
  },

  create(supplier: Supplier): Supplier {
    const suppliers = this.getAll();
    suppliers.push(supplier);
    this.save(suppliers);
    return supplier;
  },

  update(id: string, updatedSupplier: Partial<Supplier>): Supplier | null {
    const suppliers = this.getAll();
    const index = suppliers.findIndex(s => s.id === id);
    if (index === -1) return null;

    suppliers[index] = { ...suppliers[index], ...updatedSupplier };
    this.save(suppliers);
    return suppliers[index];
  },

  delete(id: string): boolean {
    const suppliers = this.getAll();
    const filtered = suppliers.filter(s => s.id !== id);
    if (filtered.length === suppliers.length) return false;

    this.save(filtered);
    return true;
  }
};
