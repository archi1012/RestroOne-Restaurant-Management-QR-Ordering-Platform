import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const statusColors = { pending: 'text-yellow-400', approved: 'text-green-400', suspended: 'text-red-400' };

const SuperAdmin = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);

  const fetchAll = () => api.get('/restaurants').then((r) => setRestaurants(r.data));
  useEffect(() => { fetchAll(); }, []);

  const updateStatus = async (id, status) => {
    await api.patch(`/restaurants/${id}/approve`, { status });
    toast.success(`Restaurant ${status}`);
    fetchAll();
  };

  return (
    <div className="min-h-screen bg-surface p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-brand-500">RestroOne</h1>
            <p className="text-gray-400">Super Admin Panel</p>
          </div>
          <button onClick={() => { logout(); navigate('/login'); }} className="btn-ghost">Logout</button>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-4">All Restaurants ({restaurants.length})</h2>
          <div className="space-y-3">
            {restaurants.map((r) => (
              <div key={r._id} className="flex items-center justify-between p-4 bg-surface rounded-lg">
                <div>
                  <p className="font-semibold">{r.name}</p>
                  <p className="text-sm text-gray-400">{r.email} · {r.owner?.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Plan: {r.plan}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-sm capitalize font-medium ${statusColors[r.status]}`}>{r.status}</span>
                  {r.status !== 'approved' && (
                    <button onClick={() => updateStatus(r._id, 'approved')} className="btn-primary py-1 px-3 text-sm">Approve</button>
                  )}
                  {r.status !== 'suspended' && (
                    <button onClick={() => updateStatus(r._id, 'suspended')} className="text-sm px-3 py-1 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors">Suspend</button>
                  )}
                </div>
              </div>
            ))}
            {restaurants.length === 0 && <p className="text-gray-500 text-center py-8">No restaurants registered yet</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuperAdmin;
