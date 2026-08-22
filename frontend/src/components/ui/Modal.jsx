import { XMarkIcon } from '@heroicons/react/24/outline';

const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-heading/40 p-4">
    <div className="bg-card border border-border rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-heading">{title}</h2>
        <button onClick={onClose} className="text-muted hover:text-heading transition-colors">
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>
      {children}
    </div>
  </div>
);

export default Modal;
