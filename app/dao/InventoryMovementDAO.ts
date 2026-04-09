import { InventoryMovement } from '../models';

const STORAGE_KEY = 'construction_inventory_movements';

export const InventoryMovementDAO = {
  getAll(): InventoryMovement[] {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  getById(id: string): InventoryMovement | undefined {
    const movements = this.getAll();
    return movements.find(m => m.id === id);
  },

  save(movements: InventoryMovement[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(movements));
  },

  create(movement: InventoryMovement): InventoryMovement {
    const movements = this.getAll();
    movements.push(movement);
    this.save(movements);
    return movement;
  },

  findByProduct(productId: string): InventoryMovement[] {
    return this.getAll().filter(m => m.productId === productId);
  },

  findByType(type: InventoryMovement['type']): InventoryMovement[] {
    return this.getAll().filter(m => m.type === type);
  }
};
