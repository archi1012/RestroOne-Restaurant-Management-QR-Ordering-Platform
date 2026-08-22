import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

// QR entry point: validates the URL context before sending a customer to login or menu.
const RestaurantEntry = () => {
  const { restaurantId, tableId } = useParams();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  useEffect(() => {
    if (loading) return;
    const target = `/restaurant/${restaurantId}/menu${tableId ? `?tableId=${tableId}` : ''}`;
    const validate = tableId
      ? api.get(`/restaurants/${restaurantId}/tables/${tableId}/context`)
      : api.get(`/restaurants/${restaurantId}`);
    validate.then((response) => {
      const restaurant = tableId ? null : response.data;
      if (restaurant && restaurant.status !== 'approved') throw new Error('This restaurant is unavailable');
      if (user?.role === 'customer') navigate(target, { replace: true });
      else if (user) setError('This QR code is only available to customer accounts.');
      else navigate(`/customer/login?redirect=${encodeURIComponent(target)}`, { replace: true });
    }).catch((err) => setError(err.response?.data?.message || err.message || 'Restaurant or table not found'));
  }, [restaurantId, tableId, user, loading, navigate]);
  return <div className="min-h-screen bg-surface flex items-center justify-center text-muted">{error || 'Opening restaurant…'}</div>;
};

export default RestaurantEntry;
