import { STATUS_LABELS } from "../utils/status";

const statusConfig = {
  empty: { label: STATUS_LABELS.empty, className: "border-blue-ink bg-blue-100 text-blue-ink" },
  available: { label: STATUS_LABELS.available, className: "border-green-ink bg-green-100 text-green-ink" },
  almost_full: { label: STATUS_LABELS.almost_full, className: "border-orange-ink bg-orange-100 text-orange-ink" },
  full: { label: STATUS_LABELS.full, className: "border-red-ink bg-red-100 text-red-ink" },
  closed: { label: STATUS_LABELS.closed, className: "border-gray-ink bg-gray-200 text-gray-ink" },
};

const unknownStatus = {
  label: "Tidak diketahui",
  className: "border-gray-ink-soft bg-gray-100 text-gray-ink-soft",
};

function StatusBadge({ status }) {
  const { label, className } = statusConfig[status] || unknownStatus;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${className}`}
    >
      <span className="mr-2 h-2 w-2 rounded-full bg-current" />
      {label}
    </span>
  );
}

export default StatusBadge;
