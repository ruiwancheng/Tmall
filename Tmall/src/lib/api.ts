import { Warehouse, Product, InventoryRecord, StockLedger, StockAlert, ApiResponse } from './types';
import { mockWarehouses, mockProducts, mockInventoryRecords, mockStockLedger, mockStockAlerts, generateId, getCurrentTime } from './mockData';

// 仓库相关API
export const warehouseApi = {
  // 获取所有仓库
  async getWarehouses(): Promise<ApiResponse<Warehouse[]>> {
    return {
      success: true,
      data: mockWarehouses,
    };
  },

  // 获取单个仓库
  async getWarehouse(id: string): Promise<ApiResponse<Warehouse>> {
    const warehouse = mockWarehouses.find(w => w.id === id);
    if (!warehouse) {
      return {
        success: false,
        data: {} as Warehouse,
        message: '仓库不存在',
      };
    }
    return {
      success: true,
      data: warehouse,
    };
  },

  // 创建仓库
  async createWarehouse(warehouse: Omit<Warehouse, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Warehouse>> {
    const newWarehouse: Warehouse = {
      ...warehouse,
      id: generateId(),
      createdAt: getCurrentTime(),
      updatedAt: getCurrentTime(),
    };
    mockWarehouses.push(newWarehouse);
    return {
      success: true,
      data: newWarehouse,
    };
  },

  // 更新仓库
  async updateWarehouse(id: string, warehouse: Partial<Warehouse>): Promise<ApiResponse<Warehouse>> {
    const index = mockWarehouses.findIndex(w => w.id === id);
    if (index === -1) {
      return {
        success: false,
        data: {} as Warehouse,
        message: '仓库不存在',
      };
    }
    mockWarehouses[index] = {
      ...mockWarehouses[index],
      ...warehouse,
      updatedAt: getCurrentTime(),
    };
    return {
      success: true,
      data: mockWarehouses[index],
    };
  },

  // 删除仓库
  async deleteWarehouse(id: string): Promise<ApiResponse<boolean>> {
    const index = mockWarehouses.findIndex(w => w.id === id);
    if (index === -1) {
      return {
        success: false,
        data: false,
        message: '仓库不存在',
      };
    }
    mockWarehouses.splice(index, 1);
    return {
      success: true,
      data: true,
    };
  },
};

// 商品相关API
export const productApi = {
  // 获取所有商品
  async getProducts(): Promise<ApiResponse<Product[]>> {
    return {
      success: true,
      data: mockProducts,
    };
  },

  // 获取单个商品
  async getProduct(id: string): Promise<ApiResponse<Product>> {
    const product = mockProducts.find(p => p.id === id);
    if (!product) {
      return {
        success: false,
        data: {} as Product,
        message: '商品不存在',
      };
    }
    return {
      success: true,
      data: product,
    };
  },

  // 创建商品
  async createProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Product>> {
    const newProduct: Product = {
      ...product,
      id: generateId(),
      createdAt: getCurrentTime(),
      updatedAt: getCurrentTime(),
    };
    mockProducts.push(newProduct);
    return {
      success: true,
      data: newProduct,
    };
  },

  // 更新商品
  async updateProduct(id: string, product: Partial<Product>): Promise<ApiResponse<Product>> {
    const index = mockProducts.findIndex(p => p.id === id);
    if (index === -1) {
      return {
        success: false,
        data: {} as Product,
        message: '商品不存在',
      };
    }
    mockProducts[index] = {
      ...mockProducts[index],
      ...product,
      updatedAt: getCurrentTime(),
    };
    return {
      success: true,
      data: mockProducts[index],
    };
  },

  // 删除商品
  async deleteProduct(id: string): Promise<ApiResponse<boolean>> {
    const index = mockProducts.findIndex(p => p.id === id);
    if (index === -1) {
      return {
        success: false,
        data: false,
        message: '商品不存在',
      };
    }
    mockProducts.splice(index, 1);
    return {
      success: true,
      data: true,
    };
  },
};

// 出入库记录相关API
export const inventoryApi = {
  // 获取所有出入库记录
  async getInventoryRecords(): Promise<ApiResponse<InventoryRecord[]>> {
    return {
      success: true,
      data: mockInventoryRecords,
    };
  },

  // 创建出入库记录
  async createInventoryRecord(record: Omit<InventoryRecord, 'id' | 'createdAt' | 'updatedAt' | 'warehouseName' | 'productName' | 'productSku'>): Promise<ApiResponse<InventoryRecord>> {
    const warehouse = mockWarehouses.find(w => w.id === record.warehouseId);
    const product = mockProducts.find(p => p.id === record.productId);
    if (!warehouse || !product) {
      return {
        success: false,
        data: {} as InventoryRecord,
        message: '仓库或商品不存在',
      };
    }
    const newRecord: InventoryRecord = {
      ...record,
      id: generateId(),
      createdAt: getCurrentTime(),
      updatedAt: getCurrentTime(),
      warehouseName: warehouse.name,
      productName: product.name,
      productSku: product.sku,
    };
    mockInventoryRecords.push(newRecord);
    // 更新库存台账
    const ledgerIndex = mockStockLedger.findIndex(l => l.warehouseId === record.warehouseId && l.productId === record.productId);
    if (ledgerIndex !== -1) {
      if (record.type === 'in') {
        mockStockLedger[ledgerIndex].currentStock += record.quantity;
      } else {
        mockStockLedger[ledgerIndex].currentStock -= record.quantity;
      }
    } else {
      const newLedger: StockLedger = {
        id: generateId(),
        warehouseId: record.warehouseId,
        productId: record.productId,
        currentStock: record.type === 'in' ? record.quantity : -record.quantity,
        minStock: product.minStock,
        warehouseName: warehouse.name,
        productName: product.name,
        productSku: product.sku,
      };
      mockStockLedger.push(newLedger);
    }
    return {
      success: true,
      data: newRecord,
    };
  },
};

// 库存台账相关API
export const stockApi = {
  // 获取库存台账
  async getStockLedger(): Promise<ApiResponse<StockLedger[]>> {
    return {
      success: true,
      data: mockStockLedger,
    };
  },

  // 按仓库筛选库存
  async getStockByWarehouse(warehouseId: string): Promise<ApiResponse<StockLedger[]>> {
    const stocks = mockStockLedger.filter(s => s.warehouseId === warehouseId);
    return {
      success: true,
      data: stocks,
    };
  },

  // 按商品筛选库存
  async getStockByProduct(productId: string): Promise<ApiResponse<StockLedger[]>> {
    const stocks = mockStockLedger.filter(s => s.productId === productId);
    return {
      success: true,
      data: stocks,
    };
  },
};

// 库存预警相关API
export const alertApi = {
  // 获取库存预警
  async getStockAlerts(): Promise<ApiResponse<StockAlert[]>> {
    const alerts = mockStockLedger.filter(s => s.currentStock < s.minStock).map(s => ({
      id: generateId(),
      warehouseId: s.warehouseId,
      productId: s.productId,
      currentStock: s.currentStock,
      minStock: s.minStock,
      warehouseName: s.warehouseName,
      productName: s.productName,
      productSku: s.productSku,
    }));
    return {
      success: true,
      data: alerts,
    };
  },
};