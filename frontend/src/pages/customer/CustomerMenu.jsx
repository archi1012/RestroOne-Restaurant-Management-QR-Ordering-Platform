import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { ShoppingCartIcon, PlusIcon, MinusIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const CustomerMenu = () => {
  const { restaurantId } = useParams();
  const [searchParams] = useSearchParams();
  const tableId = searchParams.get('tableId');
  const { user } = useAuth();
  const { cart, dispatch, total, count } = useCart();
  const navigate = useNavigate();

  const [restaurant, setRestaurant] = useState(null);
  const [items, setItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState('');

  useEffect(() => {
    Promise.all([
      api.get(`/restaurants/${restaurantId}`),
      api.get(`/restaurants/${restaurantId}/menu`),
    ]).then(([rRes, mRes]) => {
      if (rRes.data.status !== 'approved') throw new Error('This restaurant is unavailable');
      setRestaurant(rRes.data);
      const available = mRes.data.filter((i) => i.isAvailable);
      setItems(available);
      if (available.length) setActiveCategory(available[0].category);
      dispatch({ type: 'SET_RESTAURANT', restaurantId });
    }).catch((err) => toast.error(err.response?.data?.message || err.message || 'Unable to load this restaurant'));
  }, [restaurantId, dispatch]);

  const categories = [...new Set(items.map((i) => i.category))];
  const filtered = items.filter((i) => i.category === activeCategory);
  const getQty = (id) => cart.items.find((i) => i._id === id)?.qty || 0;
  const add = (item) => dispatch({ type: 'ADD', item });
  const remove = (id) => dispatch({ type: 'UPDATE_QTY', id, qty: getQty(id) - 1 });

  const goToCart = () => {
    if (!user) { toast.error('Please login to place an order'); navigate(`/customer/login?redirect=${encodeURIComponent(`/restaurant/${restaurantId}/menu${tableId ? `?tableId=${tableId}` : ''}`)}`); return; }
    if (user.role !== 'customer') { toast.error('Please use a customer account to place an order'); return; }
    navigate(`/restaurant/${restaurantId}/cart${tableId ? `?tableId=${tableId}` : ''}`);
  };

  if (!restaurant) return <div className="flex items-center justify-center h-screen bg-surface text-muted">Loading menu...</div>;

  return (
    <div className="min-h-screen bg-surface pb-24">
      {/* Header */}
      <div className="bg-card border-b border-border p-4 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-heading">{restaurant.name}</h1>
            {tableId && <p className="text-xs text-brand">Table order</p>}
          </div>
          {count > 0 && (
            <button onClick={goToCart} className="btn-primary flex items-center gap-2">
              <ShoppingCartIcon className="w-5 h-5" />
              {count} items · ₹{total.toFixed(2)}
            </button>
          )}
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-4">
        {/* Category tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
          {categories.map((cat) => (
            <button key={cat} onClick={() => setActiveCategory(cat)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-sm transition-colors ${activeCategory === cat ? 'bg-brand text-brand-text' : 'bg-border text-muted hover:text-heading'}`}>
              {cat}
            </button>
          ))}
        </div>

        {/* Items */}
        <div className="space-y-3">
          {filtered.map((item) => {
            const qty = getQty(item._id);
            return (
              <div key={item._id} className="card flex gap-4">
                {item.image && <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-lg flex-shrink-0" />}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`w-3 h-3 rounded-sm border-2 flex-shrink-0 ${item.isVeg ? 'border-badge-successText' : 'border-badge-errorText'}`}>
                          <span className={`block w-1.5 h-1.5 rounded-full m-auto mt-0.5 ${item.isVeg ? 'bg-badge-successText' : 'bg-badge-errorText'}`} />
                        </span>
                        <p className="font-semibold text-sm text-heading">{item.name}</p>
                      </div>
                      {item.description && <p className="text-xs text-muted mt-0.5 line-clamp-2">{item.description}</p>}
                      <p className="text-brand font-bold mt-1">₹{item.price}</p>
                    </div>
                    <div className="flex-shrink-0">
                      {qty === 0 ? (
                        <button onClick={() => add(item)} className="btn-primary py-1.5 px-4 text-sm">Add</button>
                      ) : (
                        <div className="flex items-center gap-2 bg-brand rounded-lg px-2 py-1">
                          <button onClick={() => remove(item._id)} className="text-brand-text"><MinusIcon className="w-4 h-4" /></button>
                          <span className="text-sm font-bold w-4 text-center text-brand-text">{qty}</span>
                          <button onClick={() => add(item)} className="text-brand-text"><PlusIcon className="w-4 h-4" /></button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sticky cart bar */}
      {count > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-card border-t border-border">
          <div className="max-w-2xl mx-auto">
            <button onClick={goToCart} className="btn-primary w-full flex items-center justify-between">
              <span>{count} items</span>
              <span>View Cart · ₹{total.toFixed(2)}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerMenu;
