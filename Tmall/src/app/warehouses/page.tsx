import { useState, useEffect } from 'react';
import { warehouseApi } from '@/lib/api';
import { Warehouse } from '@/lib/types';
import { Plus, Edit, Trash2, Save, X } from 'lucide-react';

export default function WarehousesPage() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState<Warehouse | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    description: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // 获取仓库列表
  const fetchWarehouses = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await warehouseApi.getWarehouses();
      if (response.success) {
        setWarehouses(response.data);
      } else {
        setError(response.message || '获取仓库列表失败');
      }
    } catch (err) {
      setError('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 初始化数据
  useEffect(() => {
    fetchWarehouses();
  }, []);

  // 打开新增仓库模态框
  const handleAddWarehouse = () => {
    setEditingWarehouse(null);
    setFormData({
      name: '',
      location: '',
      description: '',
    });
    setFormError(null);
    setFormSuccess(null);
    setShowModal(true);
  };

  // 打开编辑仓库模态框
  const handleEditWarehouse = (warehouse: Warehouse) => {
    setEditingWarehouse(warehouse);
    setFormData({
      name: warehouse.name,
      location: warehouse.location,
      description: warehouse.description,
    });
    setFormError(null);
    setFormSuccess(null);
    setShowModal(true);
  };

  // 删除仓库
  const handleDeleteWarehouse = async (id: string) => {
    if (confirm('确定要删除这个仓库吗？')) {
      setLoading(true);
      try {
        const response = await warehouseApi.deleteWarehouse(id);
        if (response.success) {
          fetchWarehouses();
        } else {
          setError(response.message || '删除仓库失败');
        }
      } catch (err) {
        setError('网络错误，请稍后重试');
      } finally {
        setLoading(false);
      }
    }
  };

  // 提交表单
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError(null);
    setFormSuccess(null);

    // 表单验证
    if (!formData.name) {
      setFormError('请输入仓库名称');
      setIsSubmitting(false);
      return;
    }

    if (!formData.location) {
      setFormError('请输入仓库位置');
      setIsSubmitting(false);
      return;
    }

    try {
      let response;
      if (editingWarehouse) {
        // 更新仓库
        response = await warehouseApi.updateWarehouse(editingWarehouse.id, formData);
      } else {
        // 创建仓库
        response = await warehouseApi.createWarehouse(formData);
      }

      if (response.success) {
        setFormSuccess(editingWarehouse ? '仓库更新成功' : '仓库创建成功');
        fetchWarehouses();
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
        <h2 className="text-2xl font-bold">仓库管理</h2>
        <button 
          className="btn btn-primary flex items-center gap-2"
          onClick={handleAddWarehouse}
        >
          <Plus size={18} />
          新增仓库
        </button>
      </div>

      {/* 仓库列表 */}
      <div className="overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th className="th">仓库名称</th>
              <th className="th">位置</th>
              <th className="th">描述</th>
              <th className="th">创建时间</th>
              <th className="th">操作</th>
            </tr>
          </thead>
          <tbody>
            {warehouses.length > 0 ? (
              warehouses.map(warehouse => (
                <tr key={warehouse.id}>
                  <td className="td">{warehouse.name}</td>
                  <td className="td">{warehouse.location}</td>
                  <td className="td">{warehouse.description}</td>
                  <td className="td">
                    {new Date(warehouse.createdAt).toLocaleString()}
                  </td>
                  <td className="td">
                    <div className="flex gap-2">
                      <button 
                        className="btn btn-secondary p-1"
                        onClick={() => handleEditWarehouse(warehouse)}
                        title="编辑"
                      >
                        <Edit size={16} />
                      </button>
                      <button 
                        className="btn btn-danger p-1"
                        onClick={() => handleDeleteWarehouse(warehouse.id)}
                        title="删除"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="td text-center py-8 text-gray-500">
                  暂无仓库数据
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 仓库表单模态框 */}
      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">
                {editingWarehouse ? '编辑仓库' : '新增仓库'}
              </h3>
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
                <label className="label">仓库名称</label>
                <input 
                  type="text" 
                  className="input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="请输入仓库名称"
                />
              </div>

              <div className="mb-4">
                <label className="label">位置</label>
                <input 
                  type="text" 
                  className="input"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="请输入仓库位置"
                />
              </div>

              <div className="mb-4">
                <label className="label">描述</label>
                <textarea 
                  className="input h-24"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="请输入仓库描述"
                ></textarea>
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
    </div>
  );
}