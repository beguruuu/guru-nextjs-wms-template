// ===========================================
// WMS Data Models - Industrial Wholesale B2B
// ===========================================

export type ProductCategory = 
  | 'lighting'
  | 'wire'
  | 'cable'
  | 'screw'
  | 'fitting'
  | 'switch'
  | ' conduit'
  | 'other';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  unit: string; // piece, meter, kg, box, pallet
  description: string;
  minStock: number;
  defaultLocationId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Warehouse {
  id: string;
  name: string;
  code: string;
  address: string;
  isActive: boolean;
}

export interface Location {
  id: string;
  warehouseId: string;
  code: string;
  zone: string; // A, B, C, D...
  aisle: string; // 01, 02, 03...
  rack: string; // R1, R2, R3...
  shelf: string; // S1, S2, S3...
  type: 'bin' | 'shelf' | 'pallet' | 'receiving' | 'shipping';
  capacity: number;
}

export interface Inventory {
  id: string;
  productId: string;
  warehouseId: string;
  locationId: string;
  quantity: number;
  reservedQty: number; // reserved for outbound orders
  lastMovement: Date;
}

// Inbound Types
export type PurchaseOrderStatus = 'draft' | 'sent' | 'partial' | 'received' | 'cancelled';

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  status: PurchaseOrderStatus;
  expectedDate: Date;
  receivedDate?: Date;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PurchaseOrderItem {
  id: string;
  poId: string;
  productId: string;
  productSku: string;
  productName: string;
  expectedQty: number;
  receivedQty: number;
  unit: string;
}

export interface InboundRecord {
  id: string;
  receiptNumber: string;
  poId?: string;
  supplierId: string;
  supplierName: string;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  items: InboundItem[];
  notes: string;
  createdBy: string;
  createdAt: Date;
  completedAt?: Date;
}

export interface InboundItem {
  id: string;
  productId: string;
  productSku: string;
  productName: string;
  expectedQty: number;
  receivedQty: number;
  locationId: string;
  locationCode: string;
  condition: 'good' | 'damaged' | 'missing';
}

// Outbound Types
export type SalesOrderStatus = 'draft' | 'confirmed' | 'picking' | 'packing' | 'shipped' | 'delivered' | 'cancelled';

export interface SalesOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  status: SalesOrderStatus;
  orderDate: Date;
  shipDate?: Date;
  deliveryAddress: string;
  notes: string;
  items: SalesOrderItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface SalesOrderItem {
  id: string;
  orderId: string;
  productId: string;
  productSku: string;
  productName: string;
  qty: number;
  pickedQty: number;
  unit: string;
  locationId: string;
  locationCode: string;
}

export interface OutboundTask {
  id: string;
  taskNumber: string;
  orderId: string;
  orderNumber: string;
  status: 'pending' | 'picking' | 'packing' | 'completed';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  assignedTo?: string;
  startedAt?: Date;
  completedAt?: Date;
  items: OutboundTaskItem[];
  createdAt: Date;
}

export interface OutboundTaskItem {
  id: string;
  taskId: string;
  productId: string;
  productSku: string;
  productName: string;
  requiredQty: number;
  pickedQty: number;
  locationId: string;
  locationCode: string;
}

// Supplier
export interface Supplier {
  id: string;
  code: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  isActive: boolean;
}

// Customer
export interface Customer {
  id: string;
  code: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  creditLimit: number;
  isActive: boolean;
}

// Stock Movement for audit trail
export interface StockMovement {
  id: string;
  productId: string;
  productSku: string;
  warehouseId: string;
  fromLocationId?: string;
  toLocationId?: string;
  quantity: number;
  type: 'inbound' | 'outbound' | 'transfer' | 'adjustment' | 'reserved' | 'unreserved';
  referenceType: 'purchase_order' | 'sales_order' | 'manual' | 'adjustment';
  referenceId: string;
  notes: string;
  createdBy: string;
  createdAt: Date;
}

// Dashboard Stats
export interface DashboardStats {
  totalProducts: number;
  totalInventoryValue: number;
  pendingInbound: number;
  pendingOutbound: number;
  lowStockItems: number;
  todayInbound: number;
  todayOutbound: number;
  totalOrdersThisMonth: number;
}