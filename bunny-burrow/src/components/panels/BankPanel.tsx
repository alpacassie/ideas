import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { Transaction } from '../../lib/supabase';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = ['#ffb6c1', '#98d8c8', '#87ceeb', '#dda0dd', '#ffd700', '#ff6b6b', '#b8e6cf', '#e6e6fa'];

export default function BankPanel() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const { data } = await supabase
        .from('transactions')
        .select('*')
        .order('date', { ascending: false })
        .limit(50);
      setTransactions(data || []);
      setLoading(false);
    }
    fetchData();
  }, []);

  if (loading) {
    return <div className="text-center py-8 text-gray-500">Loading...</div>;
  }

  const categoryTotals = transactions.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + Math.abs(t.amount);
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(categoryTotals)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const totalSpent = transactions.reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const topMerchants = Object.entries(
    transactions.reduce((acc, t) => {
      acc[t.merchant] = (acc[t.merchant] || 0) + Math.abs(t.amount);
      return acc;
    }, {} as Record<string, number>)
  )
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="bg-white rounded-xl p-4 border-2 border-[#ffd700]/30">
        <p className="text-sm text-gray-500">Total Recent Spending</p>
        <p className="text-3xl font-bold text-gray-800">{formatCurrency(totalSpent)}</p>
        <p className="text-xs text-gray-400 mt-1">{transactions.length} transactions</p>
      </div>

      {/* Spending by Category */}
      <div className="bg-white rounded-xl p-4 border-2 border-[#ffd700]/30">
        <h3 className="font-semibold text-gray-700 mb-3">By Category</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={70}
              >
                {chartData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => formatCurrency(Number(value))}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap gap-2 mt-2">
          {chartData.slice(0, 6).map((item, i) => (
            <span
              key={item.name}
              className="text-xs px-2 py-1 rounded-full"
              style={{ backgroundColor: `${COLORS[i % COLORS.length]}40` }}
            >
              {item.name}
            </span>
          ))}
        </div>
      </div>

      {/* Top Merchants */}
      <div className="bg-white rounded-xl p-4 border-2 border-[#ffd700]/30">
        <h3 className="font-semibold text-gray-700 mb-3">Top Merchants</h3>
        <div className="space-y-2">
          {topMerchants.map(([merchant, amount]) => (
            <div key={merchant} className="flex justify-between items-center">
              <span className="text-sm text-gray-600 truncate max-w-[200px]">{merchant}</span>
              <span className="text-sm font-medium text-gray-800">{formatCurrency(amount)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-xl p-4 border-2 border-[#ffd700]/30">
        <h3 className="font-semibold text-gray-700 mb-3">Recent</h3>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {transactions.slice(0, 10).map((t) => (
            <div key={t.id} className="flex justify-between items-center py-1 border-b border-gray-100 last:border-0">
              <div>
                <p className="text-sm text-gray-700">{t.merchant}</p>
                <p className="text-xs text-gray-400">{new Date(t.date).toLocaleDateString()}</p>
              </div>
              <span className="text-sm font-medium text-gray-800">{formatCurrency(t.amount)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
