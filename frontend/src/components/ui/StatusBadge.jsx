const colors = {
  pending:   'bg-badge-warningBg text-badge-warningText',
  preparing: 'bg-badge-infoBg text-badge-infoText',
  ready:     'bg-badge-successBg text-badge-successText',
  served:    'bg-badge-infoBg text-badge-infoText',
  paid:      'bg-border text-muted',
  cancelled: 'bg-badge-errorBg text-badge-errorText',
};

const StatusBadge = ({ status }) => (
  <span className={`badge ${colors[status] || 'bg-border text-muted'}`}>
    {status}
  </span>
);

export default StatusBadge;
