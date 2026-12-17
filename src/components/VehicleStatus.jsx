import StatusBadge from "./StatusBadge";

// Status kendaraan
function VehicleStatus({ parking }) {
  const vehicles = [
    ["Mobil", parking.carStatus, parking.carCount],
    ["Motor", parking.motorcycleStatus, parking.motorCount],
  ];

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
        {vehicles.map(([label, status, count]) => (
          <div key={label} className="rounded-lg bg-gray-50 p-3">
            <p className="text-sm font-semibold text-ink">{label}</p>
            <p className="mt-1 mb-2 text-sm text-muted">
              {["full", "closed"].includes(status)
                ? "Tidak bisa dipakai"
                : "Bisa dipakai"}
            </p>
            <StatusBadge status={status} />
            {count !== undefined && count !== "" && (
              <p className="mt-2 text-sm text-muted">± {count} kendaraan terparkir</p>
            )}
          </div>
        ))}
      </div>
      {parking.reason && (
        <p className="break-words text-sm text-muted">
          Alasan: {parking.reason}
        </p>
      )}
      {parking.statusNote && (
        <p className="break-words text-sm text-muted">
          {parking.statusNote}
        </p>
      )}
    </div>
  );
}

export default VehicleStatus;
