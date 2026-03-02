// 仓库类型
export interface Warehouse {
  id: string;
  name: string;
  location: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

// 商品类型
export interface Product {
  id: string;
  name: string;
  sku: string;
  description: string;
  minStock: number;
  createdAt: string;
  updatedAt: string;
}

// 出入库记录类型
export interface InventoryRecord {
  id: string;
  warehouseId: string;
  productId: string;
  type: 'in' | 'out';
  quantity: number;
  reason: string;
  createdAt: string;
  updatedAt: string;
  warehouseName?: string;
  productName?: string;
  productSku?: string;
}

// 库存台账类型
export interface StockLedger {
  id: string;
  warehouseId: string;
  productId: string;
  currentStock: number;
  minStock: number;
  warehouseName?: string;
  productName?: string;
  productSku?: string;
}

// 库存预警类型
export interface StockAlert {
  id: string;
  warehouseId: string;
  productId: string;
  currentStock: number;
  minStock: number;
  warehouseName?: string;
  productName?: string;
  productSku?: string;
}

// API响应类型
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

// 表单状态类型
export interface FormState {
  isSubmitting: boolean;
  error: string | null;
  success: string | null;
}