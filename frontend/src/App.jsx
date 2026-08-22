import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './context/AuthContext';

import ProtectedRoute from './components/ui/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/dashboard/Dashboard';
import MenuManagement from './pages/menu/MenuManagement';
import OrderManagement from './pages/orders/OrderManagement';
import TableManagement from './pages/tables/TableManagement';
import CustomerMenu from './pages/customer/CustomerMenu';
import Cart from './pages/customer/Cart';
import OrderStatus from './pages/customer/OrderStatus';
import SuperAdmin from './pages/superadmin/SuperAdmin';

const DashboardWrapper = ({ children }) => (
  <ProtectedRoute roles={['restaurant_admin', 'staff']}>
    <DashboardLayout>{children}</DashboardLayout>
  </ProtectedRoute>
);

const RootRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-brand-500" /></div>;
  if (user?.role === 'super_admin') return <Navigate to="/admin" replace />;
  if (user?.role === 'customer') return <Navigate to="/login" replace />;
  if (user) return <Navigate to="/dashboard" replace />;
  return <Navigate to="/login" replace />;
};

const App = () => (
  <>
    <Toaster position="top-right" toastOptions={{ style: { background: '#16213e', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' } }} />
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/dashboard" element={<DashboardWrapper><Dashboard /></DashboardWrapper>} />
      <Route path="/dashboard/menu" element={<DashboardWrapper><MenuManagement /></DashboardWrapper>} />
      <Route path="/dashboard/orders" element={<DashboardWrapper><OrderManagement /></DashboardWrapper>} />
      <Route path="/dashboard/tables" element={<DashboardWrapper><TableManagement /></DashboardWrapper>} />

      <Route path="/admin" element={<ProtectedRoute roles={['super_admin']}><SuperAdmin /></ProtectedRoute>} />

      <Route path="/menu/:restaurantId" element={<CustomerMenu />} />
      <Route path="/menu/:restaurantId/cart" element={<Cart />} />
      <Route path="/order-status/:orderId" element={<OrderStatus />} />

      <Route path="/" element={<RootRedirect />} />
      <Route path="/unauthorized" element={<div className="flex items-center justify-center h-screen text-gray-400">Access Denied</div>} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  </>
);

export default App;
