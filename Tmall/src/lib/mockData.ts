import { Warehouse, Product, InventoryRecord, StockLedger, StockAlert } from './types';

// 模拟仓库数据
export const mockWarehouses: Warehouse[] = [
  {
    id: '1',
    name: '主仓库',
    location: '北京市朝阳区',
    description: '主要存储中心',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: '2',
    name: '备用仓库',
    location: '上海市浦东新区',
    description: '备用存储中心',
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z',
  },
];

// 模拟商品数据
export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'iPhone 15',
    sku: 'IP15-001',
    description: '苹果手机',
    minStock: 10,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: '2',
    name: 'MacBook Pro',
    sku: 'MBP-001',
    description: '苹果笔记本电脑',
    minStock: 5,
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z',
  },
  {
    id: '3',
    name: 'AirPods Pro',
    sku: 'AP-001',
    description: '苹果无线耳机',
    minStock: 20,
    createdAt: '2024-01-03T00:00:00Z',
    updatedAt: '2024-01-03T00:00:00Z',
  },
];

// 模拟出入库记录数据
export const mockInventoryRecords: InventoryRecord[] = [
  {
    id: '1',
    warehouseId: '1',
    productId: '1',
    type: 'in',
    quantity: 50,
    reason: '采购入库',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    warehouseName: '主仓库',
    productName: 'iPhone 15',
    productSku: 'IP15-001',
  },
  {
    id: '2',
    warehouseId: '1',
    productId: '2',
    type: 'in',
    quantity: 20,
    reason: '采购入库',
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z',
    warehouseName: '主仓库',
    productName: 'MacBook Pro',
    productSku: 'MBP-001',
  },
  {
    id: '3',
    warehouseId: '1',
    productId: '1',
    type: 'out',
    quantity: 5,
    reason: '销售出库',
    createdAt: '2024-01-03T00:00:00Z',
    updatedAt: '2024-01-03T00:00:00Z',
    warehouseName: '主仓库',
    productName: 'iPhone 15',
    productSku: 'IP15-001',
  },
  {
    id: '4',
    warehouseId: '2',
    productId: '3',
    type: 'in',
    quantity: 100,
    reason: '采购入库',
    createdAt: '2024-01-04T00:00:00Z',
    updatedAt: '2024-01-04T00:00:00Z',
    warehouseName: '备用仓库',
    productName: 'AirPods Pro',
    productSku: 'AP-001',
  },
  {
    id: '5',
    warehouseId: '2',
    productId: '3',
    type: 'out',
    quantity: 15,
    reason: '销售出库',
    createdAt: '2024-01-05T00:00:00Z',
    updatedAt: '2024-01-05T00:00:00Z',
    warehouseName: '备用仓库',
    productName: 'AirPods Pro',
    productSku: 'AP-001',
  },
];

// 模拟库存台账数据
export const mockStockLedger: StockLedger[] = [
  {
    id: '1',
    warehouseId: '1',
    productId: '1',
    currentStock: 45,
    minStock: 10,
    warehouseName: '主仓库',
    productName: 'iPhone 15',
    productSku: 'IP15-001',
  },
  {
    id: '2',
    warehouseId: '1',
    productId: '2',
    currentStock: 20,
    minStock: 5,
    warehouseName: '主仓库',
    productName: 'MacBook Pro',
    productSku: 'MBP-001',
  },
  {
    id: '3',
    warehouseId: '2',
    productId: '3',
    currentStock: 85,
    minStock: 20,
    warehouseName: '备用仓库',
    productName: 'AirPods Pro',
    productSku: 'AP-001',
  },
];

// 模拟库存预警数据
export const mockStockAlerts: StockAlert[] = [
  // 这里可以添加库存低于最小库存的商品
];

// 生成唯一ID的函数
export const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9);
};

// 获取当前时间的函数
export const getCurrentTime = (): string => {
  return new Date().toISOString();
};