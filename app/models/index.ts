export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  unit: string;
  minStock: number;
  discount: number;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  secondLastName?: string;
  email: string;
  phoneCountryCode: string;
  phoneNumber: string;
  address: string;
  preferences: string;
  loyaltyPoints: number;
  discountPercentage: number;
  createdAt: string;
  // Campo legacy para compatibilidad
  name?: string;
}

export interface Supplier {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  products: string[];
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  subtotal: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  total: number;
  status: 'pending' | 'completed' | 'cancelled' | 'dispatched';
  deliveryMethod?: 'En tienda' | 'A domicilio';
  createdAt: string;
  createdBy: string;
  dispatchedAt?: string;
  dispatchedBy?: string;
}

export interface Sale {
  id: string;
  orderId: string;
  customerId: string;
  customerName: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  total: number;
  paymentMethod: string;
  createdAt: string;
  createdBy: string;
}

export interface Purchase {
  id: string;
  supplierId: string;
  supplierName: string;
  items: OrderItem[];
  total: number;
  status: 'pending' | 'partial' | 'received' | 'cancelled';
  createdAt: string;
  createdBy: string;
  receivedAt?: string;
  receivedBy?: string;
  discrepancies?: string;
}

export interface Invoice {
  id: string;
  saleId: string;
  customerId: string;
  customerName: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  total: number;
  createdAt: string;
}

export interface InventoryMovement {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  type: 'sale' | 'purchase' | 'adjustment';
  reference: string;
  createdAt: string;
}
