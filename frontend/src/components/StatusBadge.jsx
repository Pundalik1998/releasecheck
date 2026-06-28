import { statusLabel } from '../api';

const statusStyles = {
  done: 'text-green-700 bg-green-50',
  ongoing: 'text-amber-700 bg-amber-50',
  planned: 'text-gray-600 bg-gray-100',
};

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusStyles[status] || statusStyles.planned}`}
    >
      {statusLabel(status)}
    </span>
  );
}
