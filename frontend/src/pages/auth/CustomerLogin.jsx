import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const CustomerLogin = () => {
  const { customerLogin } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect'); // e.g. /r/abc123/table/xyz

  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await customerLogin(form.email, form.password);
      navigate(redirect || '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4">
      <div className="card w-full max-w-md">
        <button onClick={() => navigate('/login')} className="flex items-center gap-2 text-muted hover:text-heading text-sm mb-6 transition-colors">
          <ArrowLeftIcon className="w-4 h-4" /> Back
        </button>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-heading">Customer Sign In</h1>
          <p className="text-muted mt-1">Welcome back! Sign in to your account.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-muted mb-1">Email</label>
            <input className="input" type="email" placeholder="you@example.com"
              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div>
            <label className="block text-sm text-muted mb-1">Password</label>
            <input className="input" type="password" placeholder="••••••••"
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-sm text-muted mt-6">
          New customer?{' '}
          <Link
            to={`/customer/register${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
            className="text-brand hover:text-brand-hover font-medium"
          >
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default CustomerLogin;
