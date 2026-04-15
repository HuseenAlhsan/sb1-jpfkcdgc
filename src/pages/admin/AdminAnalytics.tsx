import { useEffect, useState } from 'react';
import { TrendingUp, DollarSign, ShoppingBag, Users } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Order } from '../../types';

export default function AdminAnalytics() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('orders').select('*').then(({ data }) => {
      setOrders(data || []);
      setLoading(false);
    });
  }, []);

  const totalRevenue = orders.reduce((s, o) => s + o.total_amount, 0);
  const deliveredOrders = orders.filter(o => o.status === 'delivered');
  const avgOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;

  const monthlyRevenue = Array.from({ length: 12 }, (_, i) => {
    const month = new Date();
    month.setMonth(month.getMonth() - (11 - i));
    const monthStr = month.toISOString().slice(0, 7);
    const monthOrders = orders.filter(o => o.created_at.startsWith(monthStr));
    return {
      label: month.toLocaleDateString('en-US', { month: 'short' }),
      revenue: monthOrders.reduce((s, o) => s + o.total_amount, 0),
      count: monthOrders.length,
    };
  });

  const maxRevenue = Math.max(...monthlyRevenue.map(m => m.revenue), 1);

  const statusBreakdown = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map(status => ({
    status,
    count: orders.filter(o => o.status === status).length,
    revenue: orders.filter(o => o.status === status).reduce((s, o) => s + o.total_amount, 0),
  }));

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-gray-400 text-sm mt-1">Sales performance and revenue insights</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
        {[
          { label: 'Total Revenue', value: `$${totalRevenue.toFixed(2)}`, icon: DollarSign, color: 'text-amber-400', bg: 'bg-amber-400/10' },
          { label: 'Total Orders', value: orders.length, icon: ShoppingBag, color: 'text-blue-400', bg: 'bg-blue-400/10' },
          { label: 'Delivered', value: deliveredOrders.length, icon: TrendingUp, color: 'text-green-400', bg: 'bg-green-400/10' },
          { label: 'Avg Order Value', value: `$${avgOrderValue.toFixed(2)}`, icon: Users, color: 'text-purple-400', bg: 'bg-purple-400/10' },
        ].map(card => (
          <div key={card.label} className="bg-gray-900 rounded-2xl p-5 border border-gray-800">
            <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center mb-4`}>
              <card.icon size={20} className={card.color} />
            </div>
            {loading ? <div className="h-8 w-24 bg-gray-800 rounded animate-pulse" /> :
              <p className="text-2xl font-bold text-white">{card.value}</p>}
            <p className="text-sm text-gray-400 mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Revenue Chart */}
      <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 mb-8">
        <h2 className="text-base font-semibold text-white mb-6">Monthly Revenue</h2>
        <div className="flex items-end gap-3 h-48">
          {monthlyRevenue.map((month, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-2">
              <div className="text-xs text-gray-400 font-medium">${month.revenue > 0 ? (month.revenue / 1000).toFixed(1) + 'k' : '0'}</div>
              <div className="w-full flex-1 flex items-end">
                <div
                  className="w-full rounded-t-lg bg-gradient-to-t from-amber-600 to-amber-400 hover:from-amber-500 hover:to-amber-300 transition-all cursor-pointer"
                  style={{ height: `${(month.revenue / maxRevenue) * 100}%`, minHeight: month.revenue > 0 ? '4px' : '0' }}
                  title={`${month.label}: $${month.revenue.toFixed(2)} (${month.count} orders)`}
                />
              </div>
              <span className="text-xs text-gray-500">{month.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Status Breakdown */}
      <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
        <h2 className="text-base font-semibold text-white mb-6">Orders by Status</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left py-3 text-xs font-medium text-gray-400 uppercase">Status</th>
                <th className="text-left py-3 text-xs font-medium text-gray-400 uppercase">Orders</th>
                <th className="text-left py-3 text-xs font-medium text-gray-400 uppercase">Revenue</th>
                <th className="text-left py-3 text-xs font-medium text-gray-400 uppercase">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {statusBreakdown.map(({ status, count, revenue }) => (
                <tr key={status} className="hover:bg-gray-800/50 transition-colors">
                  <td className="py-3 pr-6">
                    <span className="capitalize text-sm text-gray-300">{status}</span>
                  </td>
                  <td className="py-3 pr-6 text-sm font-semibold text-white">{count}</td>
                  <td className="py-3 pr-6 text-sm font-semibold text-white">${revenue.toFixed(2)}</td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-amber-500 rounded-full"
                          style={{ width: orders.length > 0 ? `${(count / orders.length) * 100}%` : '0%' }}
                        />
                      </div>
                      <span className="text-xs text-gray-400">
                        {orders.length > 0 ? ((count / orders.length) * 100).toFixed(1) : 0}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
