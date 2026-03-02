import { useState, useEffect } from 'react';
import { alertApi } from '@/lib/api';
import { StockAlert } from '@/lib/types';
import { AlertTriangle } from 'lucide-react';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<StockAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 获取库存预警
  const fetchStockAlerts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await alertApi.getStockAlerts();
      if (response.success) {
        setAlerts(response.data);
      } else {
        setError(response.message || '获取库存预警失败');
      }
    } catch (err) {
      setError('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 初始化数据
  useEffect(() => {
    fetchStockAlerts();
  }, []);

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
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <AlertTriangle size={24} className="text-warning" />
        库存预警
      </h2>

      {/* 库存预警列表 */}
      <div className="overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th className="th">仓库</th>
              <th className="th">商品名称</th>
              <th className="th">SKU</th>
              <th className="th">当前库存</th>
              <th className="th">最低库存</th>
              <th className="th">差额</th>
            </tr>
          </thead>
          <tbody>
            {alerts.length > 0 ? (
              alerts.map(alert => (
                <tr key={alert.id} className="bg-red-50">
                  <td className="td">{alert.warehouseName}</td>
                  <td className="td">{alert.productName}</td>
                  <td className="td">{alert.productSku}</td>
                  <td className="td font-medium text-danger">{alert.currentStock}</td>
                  <td className="td">{alert.minStock}</td>
                  <td className="td font-medium text-danger">
                    {alert.minStock - alert.currentStock}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="td text-center py-8 text-gray-500">
                  暂无库存预警
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {alerts.length > 0 && (
        <div className="mt-6 alert alert-warning">
          <div className="flex items-start gap-3">
            <AlertTriangle size={20} className="text-warning mt-0.5" />
            <div>
              <p className="font-medium">库存预警提示</p>
              <p className="text-sm">当前有 {alerts.length} 个商品库存低于最低库存，请及时补充。</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}