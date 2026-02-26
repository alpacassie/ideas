import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from 'recharts';

// Mock data for now
const mockData = {
  netWorth: 125420,
  change: 2340,
  changePercent: 1.9,
  portfolio: [
    { name: 'S&P 500 Index', value: 45000, change: 1.2 },
    { name: 'Tech Growth Fund', value: 32000, change: 2.8 },
    { name: 'Bonds', value: 18000, change: -0.3 },
    { name: 'Real Estate', value: 15000, change: 0.5 },
    { name: 'Crypto', value: 8000, change: 4.2 },
    { name: 'Cash', value: 7420, change: 0 },
  ],
  history: [
    { month: 'Sep', value: 115000 },
    { month: 'Oct', value: 118500 },
    { month: 'Nov', value: 116200 },
    { month: 'Dec', value: 121000 },
    { month: 'Jan', value: 123080 },
    { month: 'Feb', value: 125420 },
  ],
};

export default function StockPanel() {
  const formatCurrency = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

  return (
    <div className="space-y-6">
      {/* Net Worth */}
      <div className="bg-gradient-to-r from-[#87ceeb]/20 to-[#98d8c8]/20 rounded-xl p-4 border-2 border-[#87ceeb]/30">
        <p className="text-sm text-gray-500">Net Worth</p>
        <p className="text-3xl font-bold text-gray-800">{formatCurrency(mockData.netWorth)}</p>
        <p className={`text-sm ${mockData.change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
          {mockData.change >= 0 ? '↑' : '↓'} {formatCurrency(Math.abs(mockData.change))} ({mockData.changePercent}%)
        </p>
      </div>

      {/* Chart */}
      <div className="bg-white rounded-xl p-4 border-2 border-[#87ceeb]/30">
        <h3 className="font-semibold text-gray-700 mb-3">6-Month Trend</h3>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mockData.history}>
              <XAxis dataKey="month" tick={{ fontSize: 10 }} />
              <YAxis
                tick={{ fontSize: 10 }}
                domain={['dataMin - 5000', 'dataMax + 5000']}
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#87ceeb"
                strokeWidth={3}
                dot={{ fill: '#87ceeb', strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Portfolio Breakdown */}
      <div className="bg-white rounded-xl p-4 border-2 border-[#87ceeb]/30">
        <h3 className="font-semibold text-gray-700 mb-3">Portfolio</h3>
        <div className="space-y-3">
          {mockData.portfolio.map((item) => (
            <div key={item.name} className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-700">{item.name}</p>
                <p className={`text-xs ${item.change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {item.change >= 0 ? '+' : ''}{item.change}%
                </p>
              </div>
              <p className="text-sm font-medium text-gray-800">{formatCurrency(item.value)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Coming Soon */}
      <div className="bg-[#fef9e7] rounded-xl p-4 border-2 border-[#d4b896] text-center">
        <span className="text-2xl mb-2 block">🚧</span>
        <p className="text-sm text-gray-600">
          Investment tracking coming soon!
        </p>
        <p className="text-xs text-gray-400 mt-1">
          Connect your brokerage accounts
        </p>
      </div>
    </div>
  );
}
