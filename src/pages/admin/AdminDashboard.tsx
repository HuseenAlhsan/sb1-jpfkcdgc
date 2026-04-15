import { useEffect, useState } from 'react';
import { DollarSign, ShoppingBag, Users, Package, TrendingUp, Clock } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Order } from '../../types';

interface Stats {
  totalRevenue: number;
  totalOrders: number;
  totalUsers: number;
  totalProducts: number;
}

const ORDER_STATUS_COLORS: Record<string, string> = {
  pending: 'text-yellow-400',
  processing: 'text-blue-400',
  shipped: 'text-purple-400',
  delivered: 'text-green-400',
  cancelled: 'text-red-400',
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({ totalRevenue: 0, totalOrders: 0, totalUsers: 0, totalProducts: 0 });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [
        { data: orders },
        { count: userCount },
        { count: productCount },
      ] = await Promise.all([
        supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('products').select('*', { count: 'exact', head: true }).eq('is_active', true),
      ]);

      const allOrders = orders || [];
      const totalRevenue = allOrders.reduce((s, o) => s + o.total_amount, 0);

      setStats({
        totalRevenue,
        totalOrders: allOrders.length,
        totalUsers: userCount || 0,
        totalProducts: productCount || 0,
      });
      setRecentOrders(allOrders.slice(0, 10));
      setLoading(false);
    };
    fetchData();
  }, []);

  const statCards = [
    { label: 'Total Revenue', value: `$${stats.totalRevenue.toFixed(2)}`, icon: DollarSign, color: 'text-amber-400', bg: 'bg-amber-400/10', change: '+12.5%' },
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, color: 'text-blue-400', bg: 'bg-blue-400/10', change: '+8.2%' },
    { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-green-400', bg: 'bg-green-400/10', change: '+15.3%' },
    { label: 'Active Products', value: stats.totalProducts, icon: Package, color: 'text-purple-400', bg: 'bg-purple-400/10', change: '+3.1%' },
  ];

  const ordersByStatus = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map(status => ({
    status,
    count: recentOrders.filter(o => o.status === status).length,
  }));

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>
        <p className="text-gray-400 text-sm mt-1">Welcome back, here's what's happening today.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {statCards.map(card => (
          <div key={card.label} className="bg-gray-900 rounded-2xl p-5 border border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center`}>
                <card.icon size={20} className={card.color} />
              </div>
              <span className="text-xs text-green-400 flex items-center gap-1">
                <TrendingUp size={12} /> {card.change}
              </span>
            </div>
            {loading ? (
              <div className="h-8 w-24 bg-gray-800 rounded animate-pulse" />
            ) : (
              <p className="text-2xl font-bold text-white">{card.value}</p>
            )}
            <p className="text-sm text-gray-400 mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Revenue Chart (Simplified) */}
        <div className="lg:col-span-2 bg-gray-900 rounded-2xl p-6 border border-gray-800">
          <h2 className="text-base font-semibold text-white mb-6">Revenue Overview</h2>
          <div className="flex items-end gap-2 h-40">
            {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((month, i) => {
              const heights = [40, 65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 100];
              return (
                <div key={month} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t-lg bg-amber-500/70 hover:bg-amber-500 transition-colors cursor-pointer"
                    style={{ height: `${heights[i]}%` }}
                    title={`${month}: $${(heights[i] * 150).toLocaleString()}`}
                  />
                  <span className="text-xs text-gray-500">{month.slice(0,1)}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Order Status */}
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
          <h2 className="text-base font-semibold text-white mb-6">Orders by Status</h2>
          <div className="space-y-4">
            {ordersByStatus.map(({ status, count }) => (
              <div key={status} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${ORDER_STATUS_COLORS[status].replace('text-', 'bg-')}`} />
                  <span className="text-sm text-gray-300 capitalize">{status}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full"
                      style={{ width: recentOrders.length > 0 ? `${(count / recentOrders.length) * 100}%` : '0%' }}
                    />
                  </div>
                  <span className={`text-sm font-semibold ${ORDER_STATUS_COLORS[status]}`}>{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
        <div className="p-6 border-b border-gray-800">
          <h2 className="text-base font-semibold text-white">Recent Orders</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Order ID</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Customer</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Date</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Amount</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(5)].map((_, j) => (
                      <td key={j} className="px-6 py-4">
                        <div className="h-4 bg-gray-800 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-400">No orders yet</td>
                </tr>
              ) : (
                recentOrders.map(order => (
                  <tr key={order.id} className="hover:bg-gray-800/50 transition-colors">
                    <td className="px-6 py-4 text-sm font-mono text-amber-400">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">{order.full_name}</td>
                    <td className="px-6 py-4 text-sm text-gray-400 flex items-center gap-1">
                      <Clock size={12} />
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-white">${order.total_amount.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-medium capitalize ${ORDER_STATUS_COLORS[order.status]}`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
