import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  HomeIcon, ClipboardDocumentListIcon, Squares2X2Icon,
  TableCellsIcon, UsersIcon, ChartBarIcon, ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';

const navItems = [
  { to: '/dashboard', icon: HomeIcon, label: 'Dashboard' },
  { to: '/dashboard/orders', icon: ClipboardDocumentListIcon, label: 'Orders' },
  { to: '/dashboard/menu', icon: Squares2X2Icon, label: 'Menu' },
  { to: '/dashboard/tables', icon: TableCellsIcon, label: 'Tables' },
  { to: '/dashboard/staff', icon: UsersIcon, label: 'Staff', roles: ['restaurant_admin'] },
  { to: '/dashboard/analytics', icon: ChartBarIcon, label: 'Analytics' },
];

const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-60 bg-card border-r border-white/10 flex flex-col">
        <div className="p-5 border-b border-white/10">
          <h1 className="text-xl font-bold text-brand-500">RestroOne</h1>
          <p className="text-xs text-gray-400 mt-1 truncate">{user?.restaurant?.name || 'Super Admin'}</p>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems
            .filter((item) => !item.roles || item.roles.includes(user?.role))
            .map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to} to={to} end={to === '/dashboard'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${isActive ? 'bg-brand-500/20 text-brand-400' : 'text-gray-400 hover:text-white hover:bg-white/5'}`
                }
              >
                <Icon className="w-5 h-5" />
                {label}
              </NavLink>
            ))}
        </nav>
        <div className="p-3 border-t border-white/10">
          <div className="px-3 py-2 mb-1">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-gray-400 capitalize">{user?.role?.replace('_', ' ')}</p>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-3 w-full px-3 py-2 text-sm text-gray-400 hover:text-red-400 rounded-lg transition-colors">
            <ArrowRightOnRectangleIcon className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto bg-surface">
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;
