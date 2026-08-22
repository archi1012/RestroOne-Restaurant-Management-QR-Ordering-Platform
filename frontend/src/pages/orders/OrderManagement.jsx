import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import StatusBadge from '../../components/ui/StatusBadge';
import Modal from '../../components/ui/Modal';
import { useSocket } from '../../hooks/useSocket';
import toast from 'react-hot-toast';

const STATUSES = ['pending', 'preparing', 'ready', 'served', 'paid', 'cancelled'];

const OrderManagement = () => {
  const { user } = useAuth();
  const rid = user?.restaurant?._id;
  const [orders, setOrders] = useState([]);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('');

  const fetchOrders = () => {
    if (!rid) return;
    const q = filter ? `?status=${filter}` : '';
    api.get(`/restaurants/${rid}/orders${q}`).then((r) => setOrders(r.data));
  };

  useEffect(fetchOrders, [rid, filter]);

  useSocket(rid,
    (order) => { toast.success(`New order #${order.invoiceNumber}`); setOrders((prev) => [order, ...prev]); },
    (order) => setOrders((prev) => prev.map((o) => o._id === order._id ? order : o))
  );

  const updateStatus = async (orderId, status) => {
    try {
      await api.patch(`/restaurants/${rid}/orders/${orderId}/status`, { status });
      toast.success(`Order marked as ${status}`);
      fetchOrders();
      if (selected?._id === orderId) setSelected((prev) => ({ ...prev, status }));
    } catch {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-heading">Orders</h2>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setFilter('')}
            className={`text-xs px-3 py-1.5 rounded-full transition-colors ${!filter ? 'bg-brand text-brand-text' : 'bg-border text-muted hover:text-heading'}`}>
            All
          </button>
          {STATUSES.map((s) => (
            <button key={s} onClick={() => setFilter(s)}
              className={`text-xs px-3 py-1.5 rounded-full capitalize transition-colors ${filter === s ? 'bg-brand text-brand-text' : 'bg-border text-muted hover:text-heading'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {orders.map((order) => (
          <div key={order._id}
            className="card flex items-center justify-between gap-4 cursor-pointer hover:border-brand transition-colors"
            onClick={() => setSelected(order)}>
            <div>
              <p className="font-semibold text-sm text-heading">{order.invoiceNumber}</p>
              <p className="text-xs text-muted">
                {order.type} {order.table ? `· Table ${order.table.number}` : ''} · {order.items?.length} items
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-bold text-brand">₹{order.total}</span>
              <StatusBadge status={order.status} />
            </div>
          </div>
        ))}
        {orders.length === 0 && <div className="text-center py-20 text-muted">No orders found</div>}
      </div>

      {selected && (
        <Modal title={`Order ${selected.invoiceNumber}`} onClose={() => setSelected(null)}>
          <div className="space-y-4">
            <div className="flex gap-2 flex-wrap">
              <StatusBadge status={selected.status} />
              <span className="badge bg-badge-infoBg text-badge-infoText">{selected.type}</span>
            </div>

            <div className="space-y-1">
              {selected.items?.map((item, i) => (
                <div key={i} className="flex justify-between text-sm text-heading">
                  <span>{item.name} × {item.quantity}</span>
                  <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-border pt-3 space-y-1 text-sm">
              <div className="flex justify-between text-muted"><span>Subtotal</span><span>₹{selected.subtotal}</span></div>
              <div className="flex justify-between text-muted"><span>Tax</span><span>₹{selected.taxAmount}</span></div>
              {selected.discount > 0 && (
                <div className="flex justify-between text-badge-successText"><span>Discount</span><span>-₹{selected.discount}</span></div>
              )}
              <div className="flex justify-between font-bold text-brand"><span>Total</span><span>₹{selected.total}</span></div>
            </div>

            <div>
              <p className="text-xs text-muted mb-2">Update Status</p>
              <div className="flex gap-2 flex-wrap">
                {STATUSES.map((s) => (
                  <button key={s} onClick={() => updateStatus(selected._id, s)}
                    className={`text-xs px-3 py-1.5 rounded-full capitalize transition-colors ${selected.status === s ? 'bg-brand text-brand-text' : 'bg-border text-muted hover:text-heading'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default OrderManagement;
