export { ProductDAO } from './ProductDAO';
export { CustomerDAO } from './CustomerDAO';
export { SupplierDAO } from './SupplierDAO';
export { OrderDAO } from './OrderDAO';
export { SaleDAO } from './SaleDAO';
export { PurchaseDAO } from './PurchaseDAO';
export { InvoiceDAO } from './InvoiceDAO';
export { InventoryMovementDAO } from './InventoryMovementDAO';

export const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};
