import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import api from '../../api/axios';
import StatusBadge from '../../components/ui/StatusBadge';

const STEPS = ['pending', 'preparing', 'ready', 'served', 'paid'];

const OrderStatus = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    if (!orderId) return;
    api.get(`/orders/${orderId}`).then((r) => setOrder(r.data)).catch(() => {});

    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000');
    socket.emit('join_order', orderId);
    socket.on('order_updated', (updated) => {
      if (updated._id === orderId) setOrder(updated);
    });
    return () => socket.disconnect();
  }, [orderId]);

  if (!order) return <div className="flex items-center justify-center h-screen bg-surface text-muted">Loading order...</div>;

  const currentStep = STEPS.indexOf(order.status);

  return (
    <div className="min-h-screen bg-surface p-4">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8 pt-8">
          <h1 className="text-2xl font-bold text-heading">Order Status</h1>
          <p className="text-muted text-sm mt-1">{order.invoiceNumber}</p>
        </div>

        {/* Progress steps */}
        <div className="card mb-6">
          <div className="flex items-center justify-between relative">
            <div className="absolute top-4 left-0 right-0 h-0.5 bg-border z-0" />
            <div className="absolute top-4 left-0 h-0.5 bg-brand z-0 transition-all"
              style={{ width: `${(currentStep / (STEPS.length - 1)) * 100}%` }} />
            {STEPS.map((step, i) => (
              <div key={step} className="flex flex-col items-center gap-1 z-10">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${i <= currentStep ? 'bg-brand text-brand-text' : 'bg-border text-muted'}`}>
                  {i + 1}
                </div>
                <span className={`text-xs capitalize ${i <= currentStep ? 'text-brand' : 'text-muted'}`}>{step}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card space-y-3 mb-6">
          <div className="flex justify-between items-center">
            <span className="text-muted">Status</span>
            <StatusBadge status={order.status} />
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Type</span>
            <span className="capitalize text-heading">{order.type}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Total</span>
            <span className="text-brand font-bold">₹{order.total}</span>
          </div>
        </div>

        <div className="card space-y-2 mb-6">
          <h3 className="font-semibold text-heading mb-2">Items</h3>
          {order.items?.map((item, i) => (
            <div key={i} className="flex justify-between text-sm text-heading">
              <span>{item.name} × {item.quantity}</span>
              <span>₹{(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>

        <Link to={`/restaurant/${order.restaurant?._id || order.restaurant}/menu`} className="btn-secondary block text-center">Order More</Link>
      </div>
    </div>
  );
};

export default OrderStatus;
