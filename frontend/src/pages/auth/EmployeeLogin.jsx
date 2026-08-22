import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const EmployeeLogin = ({ admin = false }) => {
  const { employeeLogin, adminLogin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const submit = async (event) => {
    event.preventDefault(); setLoading(true);
    try {
      const user = await (admin ? adminLogin : employeeLogin)(form.email, form.password);
      navigate(user.role === 'super_admin' ? '/admin' : '/dashboard');
    } catch (err) { toast.error(err.response?.data?.message || 'Login failed'); }
    finally { setLoading(false); }
  };
  return <div className="min-h-screen bg-surface flex items-center justify-center p-4"><div className="card w-full max-w-md">
    <h1 className="text-2xl font-bold text-heading">{admin ? 'Super Admin Sign In' : 'Restaurant Employee Sign In'}</h1>
    <p className="text-muted mt-1 mb-7">{admin ? 'Use your secure administrator account.' : 'Use the account assigned by your administrator.'}</p>
    <form onSubmit={submit} className="space-y-4"><input className="input" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /><input className="input" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /><button className="btn-primary w-full" disabled={loading}>{loading ? 'Signing in...' : 'Sign In'}</button></form>
    {!admin && <Link to="/login" className="block text-center text-sm text-brand mt-6">Back to account choice</Link>}
  </div></div>;
};

export default EmployeeLogin;
