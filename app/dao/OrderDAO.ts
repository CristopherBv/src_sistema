import { Order } from '../models';

const STORAGE_KEY = 'construction_orders';

export const OrderDAO = {
  getAll(): Order[] {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  getById(id: string): Order | undefined {
    const orders = this.getAll();
    return orders.find(o => o.id === id);
  },

  save(orders: Order[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  },

  create(order: Order): Order {
    const orders = this.getAll();
    orders.push(order);
    this.save(orders);
    return order;
  },

  update(id: string, updatedOrder: Partial<Order>): Order | null {
    const orders = this.getAll();
    const index = orders.findIndex(o => o.id === id);
    if (index === -1) return null;

    orders[index] = { ...orders[index], ...updatedOrder };
    this.save(orders);
    return orders[index];
  },

  delete(id: string): boolean {
    const orders = this.getAll();
    const filtered = orders.filter(o => o.id !== id);
    if (filtered.length === orders.length) return false;

    this.save(filtered);
    return true;
  },

  findByStatus(status: Order['status']): Order[] {
    return this.getAll().filter(o => o.status === status);
  },

  findByCustomer(customerId: string): Order[] {
    return this.getAll().filter(o => o.customerId === customerId);
  }
};
