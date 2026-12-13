function StatusBadge({ status }) {
  const statusConfig = {
    available: {
      label: "Tersedia",
      className: "bg-green-100 text-green-700 border-green-200",
    },
    almost_full: {
      label: "Hampir Penuh",
      className: "bg-orange-100 text-orange-700 border-orange-200",
    },
    full: {
      label: "Penuh",
      className: "bg-red-100 text-red-700 border-red-200",
    },
  };

  const currentStatus = statusConfig[status] || {
    label: "Tidak diketahui",
    className: "bg-gray-100 text-gray-600 border-gray-200",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${currentStatus.className}`}
    >
      <span className="mr-2 h-2 w-2 rounded-full bg-current" />
      {currentStatus.label}
    </span>
  );
}

export default StatusBadge;