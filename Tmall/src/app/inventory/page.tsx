import { useState, useEffect, useRef } from 'react';
import { inventoryApi, warehouseApi, productApi } from '@/lib/api';
import { InventoryRecord, Warehouse, Product } from '@/lib/types';
import { Plus, Scanner, Save, X } from 'lucide-react';
import { BrowserMultiFormatReader } from '@zxing/library';

export default function InventoryPage() {
  const [records, setRecords] = useState<InventoryRecord[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [formData, setFormData] = useState({
    warehouseId: '',
    productId: '',
    type: 'in' as 'in' | 'out',
    quantity: 1,
    reason: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const codeReader = useRef<BrowserMultiFormatReader>(new BrowserMultiFormatReader());

  // 获取出入库记录
  const fetchInventoryRecords = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await inventoryApi.getInventoryRecords();
      if (response.success) {
        setRecords(response.data);
      } else {
        setError(response.message || '获取出入库记录失败');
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
    fetchInventoryRecords();
    fetchWarehouses();
    fetchProducts();
  }, []);

  // 打开新增记录模态框
  const handleAddRecord = () => {
    setFormData({
      warehouseId: '',
      productId: '',
      type: 'in',
      quantity: 1,
      reason: '',
    });
    setFormError(null);
    setFormSuccess(null);
    setShowModal(true);
  };

  // 打开扫码器
  const handleOpenScanner = () => {
    setShowScanner(true);
  };

  // 关闭扫码器
  const handleCloseScanner = () => {
    setShowScanner(false);
    codeReader.current.reset();
  };

  // 启动扫码
  useEffect(() => {
    if (showScanner && videoRef.current) {
      const startScanner = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
          videoRef.current!.srcObject = stream;
          
          codeReader.current.decodeFromVideoElement(videoRef.current, (result, err) => {
            if (result) {
              // 解析扫码结果，格式：warehouseId,productId,quantity,type
              const [warehouseId, productId, quantity, type] = result.text.split(',');
              if (warehouseId && productId && quantity && (type === 'in' || type === 'out')) {
                setFormData({
                  warehouseId,
                  productId,
                  type: type as 'in' | 'out',
                  quantity: parseInt(quantity),
                  reason: '扫码录入',
                });
                handleCloseScanner();
                setShowModal(true);
              }
            }
            if (err && !err.message.includes('No MultiFormatReader')) {
              console.error(err);
            }
          });
        } catch (err) {
          console.error('扫码失败', err);
          setError('无法访问摄像头，请检查权限');
        }
      };
      startScanner();
    }

    return () => {
      codeReader.current.reset();
    };
  }, [showScanner]);

  // 提交表单
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError(null);
    setFormSuccess(null);

    // 表单验证
    if (!formData.warehouseId) {
      setFormError('请选择仓库');
      setIsSubmitting(false);
      return;
    }

    if (!formData.productId) {
      setFormError('请选择商品');
      setIsSubmitting(false);
      return;
    }

    if (formData.quantity <= 0) {
      setFormError('数量必须大于0');
      setIsSubmitting(false);
      return;
    }

    if (!formData.reason) {
      setFormError('请输入原因');
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await inventoryApi.createInventoryRecord(formData);
      if (response.success) {
        setFormSuccess('记录创建成功');
        fetchInventoryRecords();
        // 3秒后关闭模态框
        setTimeout(() => {
          setShowModal(false);
        }, 1500);
      } else {
        setFormError(response.message || '操作失败');
      }
    } catch (err) {
      setFormError('网络错误，请稍后重试');
    } finally {
      setIsSubmitting(false);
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
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">出入库记录</h2>
        <div className="flex gap-3">
          <button 
            className="btn btn-secondary flex items-center gap-2"
            onClick={handleOpenScanner}
          >
            <Scanner size={18} />
            扫码录入
          </button>
          <button 
            className="btn btn-primary flex items-center gap-2"
            onClick={handleAddRecord}
          >
            <Plus size={18} />
            手动录入
          </button>
        </div>
      </div>

      {/* 出入库记录列表 */}
      <div className="overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th className="th">仓库</th>
              <th className="th">商品名称</th>
              <th className="th">SKU</th>
              <th className="th">类型</th>
              <th className="th">数量</th>
              <th className="th">原因</th>
              <th className="th">时间</th>
            </tr>
          </thead>
          <tbody>
            {records.length > 0 ? (
              records.map(record => (
                <tr key={record.id}>
                  <td className="td">{record.warehouseName}</td>
                  <td className="td">{record.productName}</td>
                  <td className="td">{record.productSku}</td>
                  <td className="td">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      record.type === 'in' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {record.type === 'in' ? '入库' : '出库'}
                    </span>
                  </td>
                  <td className="td">{record.quantity}</td>
                  <td className="td">{record.reason}</td>
                  <td className="td">
                    {new Date(record.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="td text-center py-8 text-gray-500">
                  暂无出入库记录
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 出入库记录表单模态框 */}
      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">新增出入库记录</h3>
              <button 
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setShowModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div className="alert alert-danger mb-4">
                {formError}
              </div>
            )}

            {formSuccess && (
              <div className="alert alert-success mb-4">
                {formSuccess}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="label">仓库</label>
                <select 
                  className="input"
                  value={formData.warehouseId}
                  onChange={(e) => setFormData({ ...formData, warehouseId: e.target.value })}
                >
                  <option value="">请选择仓库</option>
                  {warehouses.map(warehouse => (
                    <option key={warehouse.id} value={warehouse.id}>
                      {warehouse.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label className="label">商品</label>
                <select 
                  className="input"
                  value={formData.productId}
                  onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
                >
                  <option value="">请选择商品</option>
                  {products.map(product => (
                    <option key={product.id} value={product.id}>
                      {product.name} ({product.sku})
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label className="label">类型</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2">
                    <input 
                      type="radio" 
                      name="type" 
                      value="in"
                      checked={formData.type === 'in'}
                      onChange={() => setFormData({ ...formData, type: 'in' })}
                    />
                    入库
                  </label>
                  <label className="flex items-center gap-2">
                    <input 
                      type="radio" 
                      name="type" 
                      value="out"
                      checked={formData.type === 'out'}
                      onChange={() => setFormData({ ...formData, type: 'out' })}
                    />
                    出库
                  </label>
                </div>
              </div>

              <div className="mb-4">
                <label className="label">数量</label>
                <input 
                  type="number" 
                  className="input"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                  min="1"
                />
              </div>

              <div className="mb-4">
                <label className="label">原因</label>
                <input 
                  type="text" 
                  className="input"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  placeholder="请输入出入库原因"
                />
              </div>

              <div className="flex gap-3 mt-6">
                <button 
                  type="submit" 
                  className="btn btn-primary flex-1 flex items-center justify-center gap-2"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <div className="loading h-4 w-4"></div>
                  ) : (
                    <>
                      <Save size={16} />
                      保存
                    </>
                  )}
                </button>
                <button 
                  type="button" 
                  className="btn btn-secondary flex-1"
                  onClick={() => setShowModal(false)}
                  disabled={isSubmitting}
                >
                  取消
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 扫码器模态框 */}
      {showScanner && (
        <div className="modal">
          <div className="modal-content max-w-lg">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">扫码录入</h3>
              <button 
                className="text-gray-500 hover:text-gray-700"
                onClick={handleCloseScanner}
              >
                <X size={20} />
              </button>
            </div>
            <div className="relative">
              <video 
                ref={videoRef} 
                className="w-full h-64 object-cover rounded-lg"
                autoPlay
                playsInline
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-48 h-48 border-4 border-primary rounded-lg animate-pulse"></div>
              </div>
            </div>
            <div className="mt-4 text-center text-sm text-gray-600">
              请将二维码/条形码对准摄像头
            </div>
          </div>
        </div>
      )}
    </div>
  );
}