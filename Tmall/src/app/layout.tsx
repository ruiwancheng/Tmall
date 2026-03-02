import { ReactNode } from 'react';
import { BarChart3, Boxes, Package, AlertTriangle } from 'lucide-react';
import '../styles/globals.css';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <h1 className="text-xl font-bold text-primary">仓储管理系统</h1>
          <div className="text-sm text-gray-600">
            {new Date().toLocaleString()}
          </div>
        </div>
      </header>

      {/* 主体内容 */}
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row gap-6">
          {/* 侧边导航 */}
          <nav className="w-full md:w-64 bg-white rounded-lg shadow-sm p-4">
            <ul className="space-y-2">
              <li>
                <a 
                  href="/" 
                  className="nav-link nav-link-active flex items-center gap-2"
                >
                  <BarChart3 size={18} />
                  <span>库存台账</span>
                </a>
              </li>
              <li>
                <a 
                  href="/warehouses" 
                  className="nav-link nav-link-inactive flex items-center gap-2"
                >
                  <Boxes size={18} />
                  <span>仓库管理</span>
                </a>
              </li>
              <li>
                <a 
                  href="/inventory" 
                  className="nav-link nav-link-inactive flex items-center gap-2"
                >
                  <Package size={18} />
                  <span>出入库记录</span>
                </a>
              </li>
              <li>
                <a 
                  href="/alerts" 
                  className="nav-link nav-link-inactive flex items-center gap-2"
                >
                  <AlertTriangle size={18} />
                  <span>库存预警</span>
                </a>
              </li>
            </ul>
          </nav>

          {/* 主内容区 */}
          <main className="flex-1 bg-white rounded-lg shadow-sm p-6">
            {children}
          </main>
        </div>
      </div>

      {/* 底部信息 */}
      <footer className="bg-white shadow-sm mt-6 py-4">
        <div className="container mx-auto px-4 text-center text-sm text-gray-600">
          © 2026 仓储管理系统 - 设计与开发
        </div>
      </footer>
    </div>
  );
}