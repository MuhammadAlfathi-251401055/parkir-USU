import { useParking } from "../../context/ParkingContext";
import { useAuth } from "../../context/AuthContext";
import StatusBadge from "../../components/StatusBadge";

function OfficerDashboard() {
  const { parkingList, updateParkingStatus, sessionStatus } = useParking();
  const { user } = useAuth();

  // Petugas hanya melihat lokasi yang sesuai dengan parkingId miliknya.
  const assignedParking = parkingList.filter(
    (parking) => parking.id === user?.parkingId
  );

  const handleStatusChange = (parkingId, vehicleType, status) => {
    const result = updateParkingStatus(
      parkingId,
      vehicleType,
      status,
      user?.name || "Petugas",
      user?.parkingId
    );

    if (!result.success) {
      console.warn(result.message);
      window.alert(result.message);
    }
  };

  if (assignedParking.length === 0) {
    return (
      <section className="rounded-xl border border-yellow-200 bg-yellow-50 p-4">
        <h1 className="font-bold text-yellow-800">
          Lokasi Tugas Tidak Ditemukan
        </h1>
        <p className="mt-1 text-sm text-yellow-700">
          Akun Anda belum memiliki penugasan lokasi parkir yang valid.
          Silakan hubungi administrator.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <section>
        <h1 className="mt-1 text-2xl font-bold text-gray-900">
          Dashboard
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Selamat datang, {user?.name || "Petugas"}. Kelola status kendaraan
          pada lokasi parkir yang menjadi tanggung jawab Anda.
        </p>
      </section>

      {sessionStatus === "ended" && (
        <section className="rounded-xl border border-red-200 bg-red-50 p-4">
          <h2 className="font-semibold text-red-800">
            Sesi Wisuda Telah Berakhir
          </h2>
          <p className="mt-1 text-sm text-red-700">
            Pembaruan status parkir sudah tidak dapat dilakukan.
          </p>
        </section>
      )}

      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-500">Lokasi Tugas Anda</p>
        <p className="mt-1 text-lg font-bold text-green-700">
          {assignedParking[0].name}
        </p>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Pengelolaan Status Parkir
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Perbarui status mobil dan motor pada lokasi tugas Anda.
          </p>
        </div>

        {assignedParking.map((parking) => (
          <article
            key={parking.id}
            className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5"
          >
            <div className="mb-4">
              <h3 className="font-bold text-gray-900">{parking.name}</h3>
              <p className="mt-1 text-xs text-gray-500">
                {parking.distance} meter · {parking.walkingTime} menit berjalan kaki
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg bg-gray-50 p-3">
                <label
                  htmlFor={`car-${parking.id}`}
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Status Mobil
                </label>

                <div className="mb-3">
                  <StatusBadge status={parking.carStatus} />
                </div>

                <select
                  id={`car-${parking.id}`}
                  value={parking.carStatus}
                  disabled={sessionStatus !== "active"}
                  onChange={(event) =>
                    handleStatusChange(
                      parking.id,
                      "car",
                      event.target.value
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"
                >
                  <option value="available">Tersedia</option>
                  <option value="almost_full">Hampir Penuh</option>
                  <option value="full">Penuh</option>
                </select>
              </div>

              <div className="rounded-lg bg-gray-50 p-3">
                <label
                  htmlFor={`motorcycle-${parking.id}`}
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Status Motor
                </label>

                <div className="mb-3">
                  <StatusBadge status={parking.motorcycleStatus} />
                </div>

                <select
                  id={`motorcycle-${parking.id}`}
                  value={parking.motorcycleStatus}
                  disabled={sessionStatus !== "active"}
                  onChange={(event) =>
                    handleStatusChange(
                      parking.id,
                      "motorcycle",
                      event.target.value
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"
                >
                  <option value="available">Tersedia</option>
                  <option value="almost_full">Hampir Penuh</option>
                  <option value="full">Penuh</option>
                </select>
              </div>
            </div>

            <div className="mt-4 space-y-1 border-t border-gray-100 pt-3">
              <p className="text-xs text-gray-500">
                Pembaruan terakhir: {parking.updatedAt}
              </p>
              <p className="text-xs text-gray-500">
                Diperbarui oleh: {parking.officer || "Belum ada petugas"}
              </p>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

export default OfficerDashboard;