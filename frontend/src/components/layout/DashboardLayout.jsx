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
      <aside className="w-60 bg-sidebar-bg border-r border-sidebar-border flex flex-col">
        <div className="p-5 border-b border-sidebar-border">
          <h1 className="text-xl font-bold text-sidebar-activeText">RestroOne</h1>
          <p className="text-xs text-sidebar-muted mt-1 truncate">{user?.restaurant?.name || 'Super Admin'}</p>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems
            .filter((item) => !item.roles || item.roles.includes(user?.role))
            .map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to} to={to} end={to === '/dashboard'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    isActive
                      ? 'bg-sidebar-active text-sidebar-activeText'
                      : 'text-sidebar-muted hover:text-sidebar-activeText hover:bg-sidebar-active/50'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                {label}
              </NavLink>
            ))}
        </nav>
        <div className="p-3 border-t border-sidebar-border">
          <div className="px-3 py-2 mb-1">
            <p className="text-sm font-medium text-sidebar-activeText truncate">{user?.name}</p>
            <p className="text-xs capitalize" style={{ color: '#B9ADB3' }}>{user?.role?.replace('_', ' ')}</p>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-3 w-full px-3 py-2 text-sm text-sidebar-muted hover:text-badge-errorText rounded-lg transition-colors">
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
