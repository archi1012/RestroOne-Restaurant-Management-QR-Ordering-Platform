const colors = {
  pending:   'bg-yellow-500/20 text-yellow-400',
  preparing: 'bg-blue-500/20 text-blue-400',
  ready:     'bg-green-500/20 text-green-400',
  served:    'bg-purple-500/20 text-purple-400',
  paid:      'bg-gray-500/20 text-gray-400',
  cancelled: 'bg-red-500/20 text-red-400',
};

const StatusBadge = ({ status }) => (
  <span className={`badge ${colors[status] || 'bg-gray-500/20 text-gray-400'}`}>
    {status}
  </span>
);

export default StatusBadge;
