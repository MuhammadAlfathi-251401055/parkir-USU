import StatusBadge from "./StatusBadge";

function ParkingCard({ parking, onClick }) {
  return (
    <article className="w-full rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      {/* Informasi lokasi */}
      <div className="mb-4">
        <h3 className="text-base font-bold text-gray-900">
          {parking.name}
        </h3>

        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
          <span>{parking.distance} meter</span>
          <span>{parking.walkingTime} menit berjalan kaki</span>
        </div>
      </div>

      {/* Status kendaraan */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-gray-50 p-3">
          <p className="mb-2 text-xs font-medium text-gray-500">
            Mobil
          </p>
          <StatusBadge status={parking.carStatus} />
        </div>

        <div className="rounded-lg bg-gray-50 p-3">
          <p className="mb-2 text-xs font-medium text-gray-500">
            Motor
          </p>
          <StatusBadge status={parking.motorcycleStatus} />
        </div>
      </div>

      {/* Tombol detail */}
      {onClick && (
        <button
          type="button"
          onClick={() => onClick(parking.id)}
          className="mt-4 w-full rounded-lg border border-green-700 px-4 py-2.5 text-sm font-semibold text-green-700 transition hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-600"
        >
          Lihat Detail
        </button>
      )}
    </article>
  );
}

export default ParkingCard;