import { Product } from '../models';

const STORAGE_KEY = 'construction_products';

export const ProductDAO = {
  getAll(): Product[] {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  getById(id: string): Product | undefined {
    const products = this.getAll();
    return products.find(p => p.id === id);
  },

  save(products: Product[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  },

  create(product: Product): Product {
    const products = this.getAll();
    products.push(product);
    this.save(products);
    return product;
  },

  update(id: string, updatedProduct: Partial<Product>): Product | null {
    const products = this.getAll();
    const index = products.findIndex(p => p.id === id);
    if (index === -1) return null;

    products[index] = { ...products[index], ...updatedProduct };
    this.save(products);
    return products[index];
  },

  delete(id: string): boolean {
    const products = this.getAll();
    const filtered = products.filter(p => p.id !== id);
    if (filtered.length === products.length) return false;

    this.save(filtered);
    return true;
  },

  findByCategory(category: string): Product[] {
    return this.getAll().filter(p => p.category === category);
  },

  findLowStock(): Product[] {
    return this.getAll().filter(p => p.stock <= p.minStock);
  }
};
