import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('customer');
  const [form, setForm] = useState({ name: '', email: '', password: '', restaurantName: '', phone: '', address: '' });
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await register({ ...form, role });
      navigate(user.role === 'customer' ? '/menu' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="card w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-brand-500">RestroOne</h1>
          <p className="text-gray-400 mt-2">Create your account</p>
        </div>

        {/* Role Toggle */}
        <div className="flex rounded-lg bg-surface p-1 mb-6">
          {['customer', 'restaurant_admin'].map((r) => (
            <button key={r} type="button"
              className={`flex-1 py-2 text-sm rounded-md transition-colors ${role === r ? 'bg-brand-500 text-white' : 'text-gray-400 hover:text-white'}`}
              onClick={() => setRole(r)}>
              {r === 'customer' ? 'Customer' : 'Restaurant Owner'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input className="input" placeholder="Full Name" value={form.name} onChange={set('name')} required />
          <input className="input" type="email" placeholder="Email" value={form.email} onChange={set('email')} required />
          <input className="input" type="password" placeholder="Password (min 6 chars)" value={form.password} onChange={set('password')} required minLength={6} />

          {role === 'restaurant_admin' && (
            <>
              <input className="input" placeholder="Restaurant Name" value={form.restaurantName} onChange={set('restaurantName')} required />
              <input className="input" placeholder="Phone" value={form.phone} onChange={set('phone')} />
              <input className="input" placeholder="Address" value={form.address} onChange={set('address')} />
            </>
          )}

          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-400 hover:text-brand-300">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
