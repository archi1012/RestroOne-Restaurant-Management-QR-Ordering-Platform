import { useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { TrashIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';

const Cart = () => {
  const { restaurantId } = useParams();
  const [searchParams] = useSearchParams();
  const tableId = searchParams.get('tableId');
  const { cart, dispatch, total } = useCart();
  const navigate = useNavigate();
  const [type, setType] = useState(tableId ? 'dine-in' : 'takeaway');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const placeOrder = async () => {
    if (!cart.items.length) return;
    setLoading(true);
    try {
      const { data } = await api.post(`/restaurants/${restaurantId}/orders`, {
        items: cart.items.map((i) => ({ menuItem: i._id, quantity: i.qty })),
        type, notes, table: tableId,
      });
      dispatch({ type: 'CLEAR' });
      toast.success('Order placed!');
      navigate(`/order-status/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (!cart.items.length) return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center gap-4 text-muted">
      <p>Your cart is empty</p>
      <button onClick={() => navigate(-1)} className="btn-primary">Back to Menu</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface">
      <div className="max-w-2xl mx-auto p-4">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-muted hover:text-heading mb-6 transition-colors">
          <ArrowLeftIcon className="w-4 h-4" /> Back to Menu
        </button>

        <h1 className="text-2xl font-bold text-heading mb-6">Your Cart</h1>

        <div className="card space-y-3 mb-4">
          {cart.items.map((item) => (
            <div key={item._id} className="flex items-center justify-between">
              <div>
                <p className="font-medium text-heading">{item.name}</p>
                <p className="text-sm text-muted">₹{item.price} × {item.qty}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-brand">₹{(item.price * item.qty).toFixed(2)}</span>
                <button onClick={() => dispatch({ type: 'REMOVE', id: item._id })} className="text-muted hover:text-badge-errorText transition-colors">
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="card mb-4 space-y-3">
          <div>
            <p className="text-sm text-muted mb-2">Order Type</p>
            <div className="flex gap-2">
              {['dine-in', 'takeaway', 'delivery'].map((t) => (
                <button key={t} onClick={() => setType(t)}
                  className={`flex-1 py-2 text-sm rounded-lg capitalize transition-colors ${type === t ? 'bg-brand text-brand-text' : 'bg-border text-muted hover:text-heading'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <textarea className="input resize-none" rows={2} placeholder="Special instructions (optional)"
            value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>

        <div className="card mb-6 space-y-2 text-sm">
          <div className="flex justify-between text-muted"><span>Subtotal</span><span>₹{total.toFixed(2)}</span></div>
          <div className="flex justify-between font-bold text-lg text-heading"><span>Total</span><span className="text-brand">₹{total.toFixed(2)}</span></div>
          <p className="text-xs text-muted">* Tax will be calculated at checkout</p>
        </div>

        <button onClick={placeOrder} className="btn-primary w-full text-base py-3" disabled={loading}>
          {loading ? 'Placing Order...' : 'Place Order'}
        </button>
      </div>
    </div>
  );
};

export default Cart;
