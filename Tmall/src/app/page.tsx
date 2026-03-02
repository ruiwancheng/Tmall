import { useState, useEffect } from 'react';
import { stockApi, warehouseApi, productApi } from '@/lib/api';
import { StockLedger, Warehouse, Product } from '@/lib/types';
import { Search, Filter } from 'lucide-react';

export default function StockLedgerPage() {
  const [stocks, setStocks] = useState<StockLedger[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  // 获取库存数据
  const fetchStockLedger = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await stockApi.getStockLedger();
      if (response.success) {
        setStocks(response.data);
      } else {
        setError(response.message || '获取库存数据失败');
      }
    } catch (err) {
      setError('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 获取仓库数据
  const fetchWarehouses = async () => {
    try {
      const response = await warehouseApi.getWarehouses();
      if (response.success) {
        setWarehouses(response.data);
      }
    } catch (err) {
      console.error('获取仓库数据失败', err);
    }
  };

  // 获取商品数据
  const fetchProducts = async () => {
    try {
      const response = await productApi.getProducts();
      if (response.success) {
        setProducts(response.data);
      }
    } catch (err) {
      console.error('获取商品数据失败', err);
    }
  };

  // 初始化数据
  useEffect(() => {
    fetchStockLedger();
    fetchWarehouses();
    fetchProducts();
  }, []);

  // 筛选库存数据
  const filteredStocks = stocks.filter(stock => {
    const matchesWarehouse = selectedWarehouse ? stock.warehouseId === selectedWarehouse : true;
    const matchesProduct = selectedProduct ? stock.productId === selectedProduct : true;
    const matchesSearch = searchQuery ? 
      stock.productName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      stock.productSku?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      stock.warehouseName?.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchesWarehouse && matchesProduct && matchesSearch;
  });

  // 按仓库筛选
  const handleWarehouseFilter = async (warehouseId: string) => {
    setSelectedWarehouse(warehouseId);
    if (warehouseId) {
      setLoading(true);
      try {
        const response = await stockApi.getStockByWarehouse(warehouseId);
        if (response.success) {
          setStocks(response.data);
        }
      } catch (err) {
        setError('筛选库存数据失败');
      } finally {
        setLoading(false);
      }
    } else {
      fetchStockLedger();
    }
  };

  // 按商品筛选
  const handleProductFilter = async (productId: string) => {
    setSelectedProduct(productId);
    if (productId) {
      setLoading(true);
      try {
        const response = await stockApi.getStockByProduct(productId);
        if (response.success) {
          setStocks(response.data);
        }
      } catch (err) {
        setError('筛选库存数据失败');
      } finally {
        setLoading(false);
      }
    } else {
      fetchStockLedger();
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="loading"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger">
        {error}
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">库存台账</h2>
      
      {/* 筛选和搜索 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="label">仓库</label>
          <select 
            className="input" 
            value={selectedWarehouse}
            onChange={(e) => handleWarehouseFilter(e.target.value)}
          >
            <option value="">全部仓库</option>
            {warehouses.map(warehouse => (
              <option key={warehouse.id} value={warehouse.id}>
                {warehouse.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">商品</label>
          <select 
            className="input" 
            value={selectedProduct}
            onChange={(e) => handleProductFilter(e.target.value)}
          >
            <option value="">全部商品</option>
            {products.map(product => (
              <option key={product.id} value={product.id}>
                {product.name} ({product.sku})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">搜索</label>
          <div className="relative">
            <input 
              type="text" 
              className="input pl-10"
              placeholder="搜索商品名称、SKU或仓库"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          </div>
        </div>
      </div>

      {/* 库存表格 */}
      <div className="overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th className="th">仓库</th>
              <th className="th">商品名称</th>
              <th className="th">SKU</th>
              <th className="th">当前库存</th>
              <th className="th">最低库存</th>
              <th className="th">状态</th>
            </tr>
          </thead>
          <tbody>
            {filteredStocks.length > 0 ? (
              filteredStocks.map(stock => (
                <tr key={stock.id}>
                  <td className="td">{stock.warehouseName}</td>
                  <td className="td">{stock.productName}</td>
                  <td className="td">{stock.productSku}</td>
                  <td className="td">{stock.currentStock}</td>
                  <td className="td">{stock.minStock}</td>
                  <td className="td">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      stock.currentStock < stock.minStock 
                        ? 'bg-red-100 text-red-800' 
                        : stock.currentStock < stock.minStock * 1.5 
                        ? 'bg-yellow-100 text-yellow-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {stock.currentStock < stock.minStock 
                        ? '库存不足' 
                        : stock.currentStock < stock.minStock * 1.5 
                        ? '库存偏低' 
                        : '库存正常'}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="td text-center py-8 text-gray-500">
                  暂无库存数据
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}