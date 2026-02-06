"use client";

import { useState, useEffect, useCallback } from 'react';
import type {
  Product, Warehouse, Location, Inventory,
  PurchaseOrder, PurchaseOrderItem, InboundRecord, InboundItem,
  SalesOrder, SalesOrderItem, OutboundTask, OutboundTaskItem,
  Supplier, Customer, StockMovement, DashboardStats
} from '@/types/wms';

// Helper to generate IDs
export function generateId(prefix: string = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function useWMS() {
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  // Data state - starts empty
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [inboundRecords, setInboundRecords] = useState<InboundRecord[]>([]);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [outboundTasks, setOutboundTasks] = useState<OutboundTask[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);

  // Initialize - just set ready state (no demo data)
  useEffect(() => {
    console.log('[useWMS] Initializing WMS...');
    setIsLoading(false);
    setIsInitialized(true);
    console.log('[useWMS] Initialization complete');
  }, []);

  // Product functions
  const addProduct = useCallback((product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newProduct: Product = {
      ...product,
      id: generateId('prod'),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    setProducts(prev => [...prev, newProduct]);
    console.log('[useWMS] Product added:', newProduct.sku);
    return newProduct;
  }, []);

  const updateProduct = useCallback((id: string, updates: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates, updatedAt: new Date() } : p));
    console.log('[useWMS] Product updated:', id);
  }, []);

  // Inventory functions
  const getInventoryByProduct = useCallback((productId: string) => {
    return inventory.filter(inv => inv.productId === productId);
  }, [inventory]);

  const getTotalStock = useCallback((productId: string) => {
    const inv = inventory.filter(i => i.productId === productId);
    return {
      onHand: inv.reduce((sum, i) => sum + i.quantity, 0),
      reserved: inv.reduce((sum, i) => sum + i.reservedQty, 0),
      available: inv.reduce((sum, i) => sum + (i.quantity - i.reservedQty), 0)
    };
  }, [inventory]);

  const updateInventory = useCallback((
    productId: string,
    warehouseId: string,
    locationId: string,
    quantityChange: number,
    reservedChange: number = 0,
    type: 'inbound' | 'outbound' = 'inbound',
    referenceType: StockMovement['referenceType'],
    referenceId: string,
    notes: string = ''
  ) => {
    setInventory(prev => {
      const updatedInventory = [...prev];
      const existingIndex = updatedInventory.findIndex(
        inv => inv.productId === productId && inv.warehouseId === warehouseId && inv.locationId === locationId
      );

      if (existingIndex >= 0) {
        updatedInventory[existingIndex] = {
          ...updatedInventory[existingIndex],
          quantity: updatedInventory[existingIndex].quantity + quantityChange,
          reservedQty: Math.max(0, updatedInventory[existingIndex].reservedQty + reservedChange),
          lastMovement: new Date()
        };
      } else if (quantityChange > 0) {
        updatedInventory.push({
          id: generateId('inv'),
          productId,
          warehouseId,
          locationId,
          quantity: quantityChange,
          reservedQty: 0,
          lastMovement: new Date()
        });
      }

      return updatedInventory;
    });

    // Create movement record
    setMovements(prev => {
      const product = products.find(p => p.id === productId);
      const movement: StockMovement = {
        id: generateId('mov'),
        productId,
        productSku: product?.sku || '',
        warehouseId,
        fromLocationId: type === 'outbound' ? locationId : undefined,
        toLocationId: type === 'inbound' ? locationId : undefined,
        quantity: Math.abs(quantityChange),
        type,
        referenceType,
        referenceId,
        notes,
        createdBy: 'System',
        createdAt: new Date()
      };
      return [...prev, movement];
    });

    console.log(`[useWMS] Inventory updated: ${type} ${quantityChange}`);
  }, [products]);

  // Inbound functions
  const createInboundRecord = useCallback((data: Omit<InboundRecord, 'id' | 'receiptNumber' | 'createdAt'>) => {
    const newRecord: InboundRecord = {
      ...data,
      id: generateId('inb'),
      receiptNumber: `RCV-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date()
    };
    setInboundRecords(prev => [...prev, newRecord]);
    console.log('[useWMS] Inbound record created:', newRecord.receiptNumber);
    return newRecord;
  }, []);

  const completeInbound = useCallback((recordId: string) => {
    const record = inboundRecords.find(r => r.id === recordId);
    if (!record) return;

    // Update inventory for each item
    for (const item of record.items) {
      updateInventory(
        item.productId,
        'wh_001',
        item.locationId,
        item.receivedQty,
        0,
        'inbound',
        'purchase_order',
        record.poId || record.id,
        `Received via ${record.receiptNumber}`
      );
    }

    setInboundRecords(prev => prev.map(r =>
      r.id === recordId
        ? { ...r, status: 'completed' as const, completedAt: new Date() }
        : r
    ));
    console.log('[useWMS] Inbound completed:', record.receiptNumber);
  }, [inboundRecords, updateInventory]);

  // Sales Order functions
  const createSalesOrder = useCallback((data: Omit<SalesOrder, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>) => {
    const newOrder: SalesOrder = {
      ...data,
      id: generateId('so'),
      orderNumber: `SO-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    setSalesOrders(prev => [...prev, newOrder]);
    console.log('[useWMS] Sales order created:', newOrder.orderNumber);
    return newOrder;
  }, []);

  const updateSalesOrderStatus = useCallback((orderId: string, status: SalesOrder['status']) => {
    setSalesOrders(prev => prev.map(o =>
      o.id === orderId
        ? { ...o, status, updatedAt: new Date() }
        : o
    ));
    console.log('[useWMS] Order status updated:', orderId, '->', status);
  }, []);

  const reserveInventoryForOrder = useCallback((orderId: string) => {
    const order = salesOrders.find(o => o.id === orderId);
    if (!order) return;

    // Reserve inventory for each item
    for (const item of order.items) {
      setInventory(prev => prev.map(i =>
        i.productId === item.productId && i.locationId === item.locationId
          ? { ...i, reservedQty: i.reservedQty + item.qty }
          : i
      ));
    }

    updateSalesOrderStatus(orderId, 'confirmed');
    console.log('[useWMS] Inventory reserved for order:', order.orderNumber);
  }, [salesOrders, updateSalesOrderStatus]);

  // Outbound functions
  const createOutboundTask = useCallback((orderId: string) => {
    const order = salesOrders.find(o => o.id === orderId);
    if (!order) return;

    const task: OutboundTask = {
      id: generateId('out'),
      taskNumber: `PK-${Date.now().toString(36).toUpperCase()}`,
      orderId,
      orderNumber: order.orderNumber,
      status: 'pending',
      priority: 'normal',
      items: order.items.map(item => ({
        id: generateId('oti'),
        taskId: '',
        productId: item.productId,
        productSku: item.productSku,
        productName: item.productName,
        requiredQty: item.qty,
        pickedQty: 0,
        locationId: item.locationId,
        locationCode: item.locationCode
      })),
      createdAt: new Date()
    };

    setOutboundTasks(prev => [...prev, task]);
    console.log('[useWMS] Outbound task created:', task.taskNumber);
    return task;
  }, [salesOrders]);

  const completeOutboundTask = useCallback((taskId: string) => {
    const task = outboundTasks.find(t => t.id === taskId);
    if (!task) return;

    // Deduct inventory for picked items
    for (const item of task.items) {
      updateInventory(
        item.productId,
        'wh_001',
        item.locationId,
        -item.pickedQty,
        -item.requiredQty,
        'outbound',
        'sales_order',
        task.orderId,
        `Shipped via ${task.taskNumber}`
      );
    }

    // Update task status
    setOutboundTasks(prev => prev.map(t =>
      t.id === taskId
        ? { ...t, status: 'completed' as const, completedAt: new Date() }
        : t
    ));

    // Update order status
    updateSalesOrderStatus(task.orderId, 'shipped');
    console.log('[useWMS] Outbound task completed:', task.taskNumber);
  }, [outboundTasks, updateInventory, updateSalesOrderStatus]);

  // Dashboard stats
  const getDashboardStats = useCallback((): DashboardStats => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lowStockItems = products.filter(p => {
      const stock = getTotalStock(p.id);
      return stock.available <= p.minStock;
    }).length;

    return {
      totalProducts: products.length,
      totalInventoryValue: inventory.reduce((sum, inv) => {
        const product = products.find(p => p.id === inv.productId);
        return sum + (inv.quantity * (product ? 10 : 0));
      }, 0),
      pendingInbound: inboundRecords.filter(r => r.status === 'pending' || r.status === 'processing').length,
      pendingOutbound: outboundTasks.filter(t => t.status === 'pending' || t.status === 'picking').length,
      lowStockItems,
      todayInbound: inboundRecords.filter(r => r.createdAt >= today).length,
      todayOutbound: outboundTasks.filter(t => t.createdAt >= today).length,
      totalOrdersThisMonth: salesOrders.filter(o => o.orderDate.getMonth() === today.getMonth()).length
    };
  }, [products, inventory, inboundRecords, outboundTasks, salesOrders, getTotalStock]);

  return {
    isLoading,
    isInitialized,
    products,
    warehouses,
    locations,
    suppliers,
    customers,
    inventory,
    purchaseOrders,
    inboundRecords,
    salesOrders,
    outboundTasks,
    movements,
    addProduct,
    updateProduct,
    getInventoryByProduct,
    getTotalStock,
    updateInventory,
    createInboundRecord,
    completeInbound,
    createSalesOrder,
    updateSalesOrderStatus,
    reserveInventoryForOrder,
    createOutboundTask,
    completeOutboundTask,
    getDashboardStats
  };
}