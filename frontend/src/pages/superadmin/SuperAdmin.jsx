import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const statusColors = {
  pending:   'text-badge-warningText',
  approved:  'text-badge-successText',
  suspended: 'text-badge-errorText',
};

const SuperAdmin = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);
  const [customers, setCustomers] = useState([]);

  const fetchAll = () => api.get('/restaurants').then((r) => setRestaurants(r.data));
  const fetchCustomers = () => api.get('/customers').then((r) => setCustomers(r.data));
  useEffect(() => { fetchAll(); fetchCustomers(); }, []);

  const updateStatus = async (id, status) => {
    await api.patch(`/restaurants/${id}/approve`, { status });
    toast.success(`Restaurant ${status}`);
    fetchAll();
  };

  const deleteRestaurant = async (id) => {
    if (!confirm('Delete this restaurant and all of its restaurant-scoped data? Global customer accounts will be retained.')) return;
    try { await api.delete(`/restaurants/${id}`); toast.success('Restaurant deleted'); fetchAll(); }
    catch (err) { toast.error(err.response?.data?.message || 'Unable to delete restaurant'); }
  };

  const regenerateQr = async (id) => {
    try { const { data } = await api.post(`/restaurants/${id}/qr`); window.open(data.qrCode, '_blank'); }
    catch (err) { toast.error(err.response?.data?.message || 'Unable to generate QR code'); }
  };

  return (
    <div className="min-h-screen bg-surface p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-brand">RestroOne</h1>
            <p className="text-muted">Super Admin Panel</p>
          </div>
          <button onClick={() => { logout(); navigate('/login'); }} className="btn-ghost">Logout</button>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold text-heading mb-4">All Restaurants ({restaurants.length})</h2>
          <div className="space-y-3">
            {restaurants.map((r) => (
              <div key={r._id} className="flex items-center justify-between p-4 bg-surface border border-border rounded-lg">
                <div>
                  <p className="font-semibold text-heading">{r.name}</p>
                  <p className="text-sm text-muted">{r.email} · {r.owner?.name}</p>
                  <p className="text-xs text-muted mt-0.5">Plan: {r.plan}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-sm capitalize font-medium ${statusColors[r.status]}`}>{r.status}</span>
                  {r.status !== 'approved' && (
                    <button onClick={() => updateStatus(r._id, 'approved')} className="btn-primary py-1 px-3 text-sm">Approve</button>
                  )}
                  {r.status !== 'suspended' && (
                    <button onClick={() => updateStatus(r._id, 'suspended')}
                      className="text-sm px-3 py-1 rounded-lg bg-badge-errorBg text-badge-errorText hover:opacity-80 transition-opacity">
                      Suspend
                    </button>
                  )}
                  <button onClick={() => regenerateQr(r._id)} className="btn-ghost py-1 px-3 text-sm">QR</button>
                  <button onClick={() => deleteRestaurant(r._id)} className="text-sm text-badge-errorText hover:opacity-80">Delete</button>
                </div>
              </div>
            ))}
            {restaurants.length === 0 && <p className="text-muted text-center py-8">No restaurants registered yet</p>}
          </div>
        </div>

        <div className="card mt-6">
          <h2 className="text-xl font-semibold text-heading mb-4">Global Customers ({customers.length})</h2>
          <div className="space-y-2">
            {customers.slice(0, 10).map((customer) => <div key={customer._id} className="flex justify-between text-sm p-3 bg-surface border border-border rounded-lg"><span className="font-medium text-heading">{customer.name}</span><span className="text-muted">{customer.email}</span></div>)}
            {!customers.length && <p className="text-muted text-center py-4">No customer accounts yet</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuperAdmin;
