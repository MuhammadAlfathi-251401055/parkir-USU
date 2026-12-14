const statusConfig = {
  empty: { label: "Kosong", className: "border-blue-ink bg-blue-100 text-blue-ink" },
  available: { label: "Tersedia", className: "border-green-ink bg-green-100 text-green-ink" },
  almost_full: { label: "Hampir Penuh", className: "border-orange-ink bg-orange-100 text-orange-ink" },
  full: { label: "Penuh", className: "border-red-ink bg-red-100 text-red-ink" },
  closed: { label: "Ditutup", className: "border-gray-ink bg-gray-200 text-gray-ink" },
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
