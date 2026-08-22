import { useNavigate } from 'react-router-dom';
import { UserIcon, BuildingStorefrontIcon } from '@heroicons/react/24/outline';

const EntryChoice = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-brand">RestroOne</h1>
          <p className="text-muted mt-3 text-lg">How would you like to continue?</p>
        </div>

        <div className="space-y-4">
          <button
            onClick={() => navigate('/customer/login')}
            className="w-full card flex items-center gap-5 p-6 hover:border-brand transition-colors text-left group"
          >
            <div className="w-12 h-12 rounded-xl bg-badge-infoBg flex items-center justify-center flex-shrink-0 group-hover:bg-brand/10 transition-colors">
              <UserIcon className="w-6 h-6 text-badge-infoText group-hover:text-brand transition-colors" />
            </div>
            <div>
              <p className="font-semibold text-heading text-lg">Customer</p>
              <p className="text-sm text-muted mt-0.5">Browse menus, place orders, track your food</p>
            </div>
          </button>

          <button
            onClick={() => navigate('/restaurant/login')}
            className="w-full card flex items-center gap-5 p-6 hover:border-brand transition-colors text-left group"
          >
            <div className="w-12 h-12 rounded-xl bg-badge-warningBg flex items-center justify-center flex-shrink-0 group-hover:bg-brand/10 transition-colors">
              <BuildingStorefrontIcon className="w-6 h-6 text-badge-warningText group-hover:text-brand transition-colors" />
            </div>
            <div>
              <p className="font-semibold text-heading text-lg">Restaurant Employee</p>
              <p className="text-sm text-muted mt-0.5">Manage orders, menu, tables and operations</p>
            </div>
          </button>
        </div>

        <p className="text-center text-xs text-muted mt-8">
          RestroOne · Restaurant Management Platform
        </p>
      </div>
    </div>
  );
};

export default EntryChoice;
