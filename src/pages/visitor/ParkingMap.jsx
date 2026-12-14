import { Link } from "react-router-dom";
import { useParking } from "../../context/ParkingContext";
import StatusBadge from "../../components/StatusBadge";
import VehicleStatus from "../../components/VehicleStatus";
import Distance from "../../components/Distance";

function ParkingMap() {
  const { parkingList } = useParking();

  return (
    <div className="space-y-6">
      {/* Header */}
      <section>
        <h1 className="text-2xl font-bold text-brand">Status Parkir USU</h1>

        <p className="mt-2 text-sm text-muted">
          Bandingkan semua lokasi dan pelajari arti setiap status.
        </p>
      </section>

      {/* Daftar lokasi */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-ink">
            Pilih Lokasi Parkir
          </h2>
          <p className="mt-1 text-sm text-muted">
            Tersedia {parkingList.length} lokasi parkir.
          </p>
        </div>

        {parkingList.map((parking) => (
          <Link
            key={parking.id}
            to={`/parking/${parking.id}`}
            className="card block transition-colors hover:bg-brand-soft"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-ink">{parking.name}</h3>

                <p className="mt-1 text-xs text-muted">
                  <Distance parking={parking} />
                </p>
              </div>

              <span className="shrink-0 text-sm font-semibold text-brand">
                Lihat detail
              </span>
            </div>

            <div className="mt-4">
              <VehicleStatus parking={parking} />
            </div>
          </Link>
        ))}
      </section>

      {/* Keterangan */}
      <section className="rounded-lg border border-mist-dark bg-mist-soft p-4">
        <h2 className="font-semibold text-ink">Keterangan Status</h2>

        <div className="mt-3 space-y-3">
          {[
            ["Bisa dipakai", ["empty", "available", "almost_full"]],
            ["Tidak bisa dipakai", ["full", "closed"]],
          ].map(([label, statuses]) => (
            <div key={label}>
              <p className="mb-2 text-sm text-ink">{label}</p>
              <div className="flex flex-wrap gap-2">
                {statuses.map((status) => (
                  <StatusBadge key={status} status={status} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default ParkingMap;
