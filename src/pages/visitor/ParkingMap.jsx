import { useNavigate } from "react-router-dom";
import { useParking } from "../../context/ParkingContext";
import StatusBadge from "../../components/StatusBadge";

function ParkingMap() {
  const { parkingList } = useParking();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* Header */}
      <section>
        <p className="text-sm font-medium text-green-700">
          Peta Lokasi
        </p>

        <h1 className="mt-1 text-2xl font-bold text-gray-900">
          Peta Parkir USU
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Lihat lokasi parkir berdasarkan titik acuan Auditorium USU.
        </p>
      </section>

      {/* Denah skematis */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="mb-4">
          <h2 className="font-bold text-gray-900">
            Denah Lokasi Parkir
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            Gambaran skematis lokasi, bukan skala geografis sebenarnya.
          </p>
        </div>

        <div className="rounded-xl border border-green-200 bg-green-50 p-4">
          <div className="mx-auto flex max-w-xs flex-col items-center">
            <div className="flex h-16 w-full items-center justify-center rounded-xl border-2 border-green-700 bg-white text-center">
              <div>
                <p className="text-xs font-medium text-green-700">
                  TITIK ACUAN
                </p>
                <p className="font-bold text-gray-900">
                  Auditorium USU
                </p>
              </div>
            </div>

            <div className="h-8 w-0.5 bg-green-600" />

            <div className="w-full rounded-lg border border-dashed border-green-500 p-3 text-center">
              <p className="text-xs font-semibold text-green-800">
                AREA LOKASI PARKIR
              </p>
              <p className="mt-1 text-xs text-green-700">
                Pilih lokasi di bawah untuk melihat detail.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Daftar lokasi */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Pilih Lokasi Parkir
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Tersedia {parkingList.length} lokasi parkir.
          </p>
        </div>

        {parkingList.map((parking) => (
          <button
            key={parking.id}
            type="button"
            onClick={() => navigate(`/parking/${parking.id}`)}
            className="w-full rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm transition hover:border-green-500 hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-600"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-gray-900">
                  {parking.name}
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  {parking.distance} meter · {parking.walkingTime} menit berjalan kaki
                </p>
              </div>

              <span className="shrink-0 text-sm font-semibold text-green-700">
                Detail →
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-gray-50 p-3">
                <p className="mb-2 text-xs text-gray-500">
                  Mobil
                </p>
                <StatusBadge status={parking.carStatus} />
              </div>

              <div className="rounded-lg bg-gray-50 p-3">
                <p className="mb-2 text-xs text-gray-500">
                  Motor
                </p>
                <StatusBadge status={parking.motorcycleStatus} />
              </div>
            </div>
          </button>
        ))}
      </section>

      {/* Keterangan */}
      <section className="rounded-xl border border-blue-200 bg-blue-50 p-4">
        <h2 className="font-semibold text-blue-900">
          Keterangan Status
        </h2>

        <div className="mt-3 space-y-3">
          <div className="flex items-center gap-3">
            <StatusBadge status="available" />
            <span className="text-sm text-blue-900">Tersedia</span>
          </div>

          <div className="flex items-center gap-3">
            <StatusBadge status="almost_full" />
            <span className="text-sm text-blue-900">Hampir Penuh</span>
          </div>

          <div className="flex items-center gap-3">
            <StatusBadge status="full" />
            <span className="text-sm text-blue-900">Penuh</span>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ParkingMap;