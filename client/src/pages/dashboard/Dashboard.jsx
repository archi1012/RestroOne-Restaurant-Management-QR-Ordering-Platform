import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useSocket } from '../../hooks/useSocket';
import toast from 'react-hot-toast';

const StatCard = ({ label, value, sub }) => (
  <div className="card">
    <p className="text-sm text-gray-400">{label}</p>
    <p className="text-3xl font-bold mt-1">{value}</p>
    {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const restaurantId = user?.restaurant?._id;
  const [stats, setStats] = useState(null);

  const fetchStats = () => {
    if (!restaurantId) return;
    api.get(`/restaurants/${restaurantId}/dashboard`)
      .then((r) => setStats(r.data))
      .catch(() => {});
  };

  useEffect(fetchStats, [restaurantId]);

  useSocket(restaurantId,
    () => { toast.success('New order received!'); fetchStats(); },
    () => fetchStats()
  );

  if (!stats) return <div className="p-8 text-gray-400">Loading dashboard...</div>;

  return (
    <div className="p-8 space-y-6">
      <h2 className="text-2xl font-bold">Dashboard</h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Today's Orders" value={stats.today.count} />
        <StatCard label="Today's Revenue" value={`₹${stats.today.revenue?.toFixed(2) || 0}`} />
        <StatCard label="Monthly Revenue" value={`₹${stats.monthlyRevenue?.toFixed(2) || 0}`} />
      </div>

      {stats.weeklyRevenue?.length > 0 && (
        <div className="card">
          <h3 className="text-sm font-semibold text-gray-400 mb-4">Weekly Revenue</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={stats.weeklyRevenue}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="_id" tick={{ fill: '#9ca3af', fontSize: 11 }} />
              <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#16213e', border: 'none', borderRadius: 8 }} />
              <Area type="monotone" dataKey="revenue" stroke="#f97316" fill="url(#rev)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {stats.topItems?.length > 0 && (
        <div className="card">
          <h3 className="text-sm font-semibold text-gray-400 mb-3">Top Items</h3>
          <div className="space-y-2">
            {stats.topItems.map((item) => (
              <div key={item._id} className="flex justify-between text-sm">
                <span>{item._id}</span>
                <span className="text-brand-400">{item.count} orders</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
