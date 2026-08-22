import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import Modal from '../../components/ui/Modal';
import toast from 'react-hot-toast';
import { PlusIcon, TrashIcon, QrCodeIcon } from '@heroicons/react/24/outline';

const statusColors = {
  available: 'text-badge-successText',
  occupied:  'text-badge-warningText',
  reserved:  'text-badge-infoText',
};

const TableManagement = () => {
  const { user } = useAuth();
  const rid = user?.restaurant?._id;
  const [tables, setTables] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [qrModal, setQrModal] = useState(null);
  const [form, setForm] = useState({ number: '', capacity: 4 });

  const fetchTables = () => api.get(`/restaurants/${rid}/tables`).then((r) => setTables(r.data));
  useEffect(() => { if (rid) fetchTables(); }, [rid]);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/restaurants/${rid}/tables`, form);
      toast.success('Table added');
      setShowAdd(false);
      setForm({ number: '', capacity: 4 });
      fetchTables();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error adding table');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this table?')) return;
    await api.delete(`/restaurants/${rid}/tables/${id}`);
    toast.success('Table deleted');
    fetchTables();
  };

  const updateStatus = async (id, status) => {
    await api.put(`/restaurants/${rid}/tables/${id}`, { status });
    fetchTables();
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-heading">Tables</h2>
        <button className="btn-primary flex items-center gap-2" onClick={() => setShowAdd(true)}>
          <PlusIcon className="w-4 h-4" /> Add Table
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {tables.map((table) => (
          <div key={table._id} className="card text-center space-y-2">
            <p className="text-2xl font-bold text-heading">T{table.number}</p>
            <p className="text-xs text-muted">Capacity: {table.capacity}</p>
            <select
              value={table.status}
              onChange={(e) => updateStatus(table._id, e.target.value)}
              className={`text-xs bg-surface border border-border rounded px-2 py-1 ${statusColors[table.status]}`}>
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
              <option value="reserved">Reserved</option>
            </select>
            <div className="flex justify-center gap-2">
              {table.qrCode && (
                <button onClick={() => setQrModal(table)} className="text-muted hover:text-brand transition-colors">
                  <QrCodeIcon className="w-5 h-5" />
                </button>
              )}
              <button onClick={() => handleDelete(table._id)} className="text-muted hover:text-badge-errorText transition-colors">
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {tables.length === 0 && <div className="text-center py-20 text-muted">No tables yet. Add your first table!</div>}

      {showAdd && (
        <Modal title="Add Table" onClose={() => setShowAdd(false)}>
          <form onSubmit={handleAdd} className="space-y-3">
            <input className="input" type="number" placeholder="Table Number" value={form.number}
              onChange={(e) => setForm({ ...form, number: e.target.value })} required min="1" />
            <input className="input" type="number" placeholder="Capacity" value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: +e.target.value })} required min="1" />
            <div className="flex gap-3">
              <button type="submit" className="btn-primary flex-1">Add Table</button>
              <button type="button" className="btn-ghost flex-1" onClick={() => setShowAdd(false)}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}

      {qrModal && (
        <Modal title={`QR Code — Table ${qrModal.number}`} onClose={() => setQrModal(null)}>
          <div className="flex flex-col items-center gap-4">
            <img src={qrModal.qrCode} alt="QR Code" className="w-48 h-48 rounded-lg border border-border" />
            <p className="text-sm text-muted text-center">Customers scan this to order from Table {qrModal.number}</p>
            <a href={qrModal.qrCode} download={`table-${qrModal.number}-qr.png`} className="btn-primary">Download QR</a>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default TableManagement;
