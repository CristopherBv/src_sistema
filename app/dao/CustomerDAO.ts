import { Customer } from '../models';

const STORAGE_KEY = 'construction_customers';

export const CustomerDAO = {
  getAll(): Customer[] {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  getById(id: string): Customer | undefined {
    const customers = this.getAll();
    return customers.find(c => c.id === id);
  },

  save(customers: Customer[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customers));
  },

  create(customer: Customer): Customer {
    const customers = this.getAll();
    customers.push(customer);
    this.save(customers);
    return customer;
  },

  update(id: string, updatedCustomer: Partial<Customer>): Customer | null {
    const customers = this.getAll();
    const index = customers.findIndex(c => c.id === id);
    if (index === -1) return null;

    customers[index] = { ...customers[index], ...updatedCustomer };
    this.save(customers);
    return customers[index];
  },

  delete(id: string): boolean {
    const customers = this.getAll();
    const filtered = customers.filter(c => c.id !== id);
    if (filtered.length === customers.length) return false;

    this.save(filtered);
    return true;
  }
};
