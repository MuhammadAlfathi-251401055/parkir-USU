import VehicleStatus from "./VehicleStatus";
import Distance from "./Distance";
import ParkingPhoto from "./ParkingPhoto";
import UpdateInfo from "./UpdateInfo";

function ParkingCard({ parking, onClick }) {
  return (
    <article className="card">
      {/* Foto lokasi */}
      {parking.photo && (
        <div className="mb-4">
          <ParkingPhoto parking={parking} />
        </div>
      )}

      {/* Informasi lokasi */}
      <div className="mb-4">
        <h3 className="text-base font-bold text-ink">{parking.name}</h3>

        <div className="mt-1 text-sm text-muted">
          <Distance parking={parking} />
        </div>
      </div>

      {/* Status kendaraan */}
      <VehicleStatus parking={parking} />
      <div className="mt-3">
        <UpdateInfo parking={parking} />
      </div>

      {/* Tombol detail */}
      {onClick && (
        <button
          type="button"
          onClick={() => onClick(parking.id)}
          className="btn btn-outline mt-4 w-full"
        >
          Lihat Detail
        </button>
      )}
    </article>
  );
}

export default ParkingCard;
