import { useState } from "react";
import { useParking } from "../../context/ParkingContext";
import StatusBadge from "../../components/StatusBadge";

function AdminDashboard() {
  const {
    parkingList,
    sessionStatus,
    startGraduationSession,
    endGraduationSession,
    resetParkingData,
  } = useParking();

  const [confirmation, setConfirmation] = useState(null);

  // Ringkasan kondisi parkir
  const totalLocations = parkingList.length;

  const availableCar = parkingList.filter(
    (parking) => parking.carStatus === "available"
  ).length;

  const availableMotorcycle = parkingList.filter(
    (parking) => parking.motorcycleStatus === "available"
  ).length;

  const fullLocations = parkingList.filter(
    (parking) =>
      parking.carStatus === "full" &&
      parking.motorcycleStatus === "full"
  ).length;

  // Konfirmasi tindakan administrator
  const handleEndSession = () => {
    setConfirmation({
      title: "Akhiri Sesi Wisuda?",
      message:
        "Apakah kamu yakin ingin mengakhiri sesi wisuda? Petugas tidak akan bisa mengubah status parkir setelah sesi berakhir.",
      confirmText: "Ya, Akhiri Sesi",
      action: "end",
    });
  };

  const handleStartSession = () => {
    setConfirmation({
      title: "Mulai Sesi Wisuda?",
      message:
        "Apakah kamu yakin ingin memulai kembali sesi wisuda? Petugas akan bisa memperbarui status parkir.",
      confirmText: "Ya, Mulai Sesi",
      action: "start",
    });
  };

  const handleResetParking = () => {
    setConfirmation({
      title: "Reset Data Parkir?",
      message:
        "Seluruh status parkir akan dikembalikan ke kondisi awal, termasuk informasi petugas dan jam pembaruan.",
      confirmText: "Ya, Reset Data",
      action: "reset",
    });
  };

  const handleConfirmAction = () => {
    if (!confirmation) return;

    if (confirmation.action === "end") {
      endGraduationSession();
    } else if (confirmation.action === "start") {
      startGraduationSession();
    } else if (confirmation.action === "reset") {
      resetParkingData();
    }

    setConfirmation(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section>

        <h1 className="mt-1 text-2xl font-bold text-gray-900">
          Dashboard
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Pantau kondisi seluruh lokasi parkir dan kelola sesi wisuda.
        </p>
      </section>

      {/* Ringkasan */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">Total Lokasi</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {totalLocations}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Lokasi parkir terdaftar
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">Mobil Tersedia</p>
          <p className="mt-2 text-3xl font-bold text-green-700">
            {availableCar}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Dari {totalLocations} lokasi
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">Motor Tersedia</p>
          <p className="mt-2 text-3xl font-bold text-green-700">
            {availableMotorcycle}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Dari {totalLocations} lokasi
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">Lokasi Penuh</p>
          <p className="mt-2 text-3xl font-bold text-red-600">
            {fullLocations}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Mobil dan motor penuh
          </p>
        </div>
      </section>

      {/* Kondisi Lokasi Parkir */}
      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-gray-900">
            Kondisi Lokasi Parkir
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Status kendaraan dan informasi pembaruan setiap lokasi.
          </p>
        </div>

        <div className="space-y-4">
          {parkingList.map((parking) => (
            <article
              key={parking.id}
              className="rounded-lg border border-gray-200 p-4"
            >
              <div className="mb-4">
                <h3 className="font-semibold text-gray-900">
                  {parking.name}
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  {parking.distance} meter dari titik acuan
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-gray-50 p-3">
                  <p className="mb-2 text-xs font-medium text-gray-500">
                    Status Mobil
                  </p>
                  <StatusBadge status={parking.carStatus} />
                </div>

                <div className="rounded-lg bg-gray-50 p-3">
                  <p className="mb-2 text-xs font-medium text-gray-500">
                    Status Motor
                  </p>
                  <StatusBadge status={parking.motorcycleStatus} />
                </div>
              </div>

              <div className="mt-3 space-y-1 border-t border-gray-100 pt-3">
                <div className="flex justify-between gap-3 text-xs">
                  <span className="text-gray-500">
                    Pembaruan terakhir
                  </span>
                  <span className="font-medium text-gray-700">
                    {parking.updatedAt || "Belum diperbarui"}
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-xs">
                  <span className="text-gray-500">
                    Diperbarui oleh
                  </span>
                  <span className="font-medium text-gray-700">
                    {parking.officer || "Belum ada petugas"}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Pengelolaan Sesi Wisuda */}
      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4">
          <h2 className="font-bold text-gray-900">
            Pengelolaan Sesi Wisuda
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Status sesi:
            <span
              className={`ml-2 font-semibold ${
                sessionStatus === "active"
                  ? "text-green-700"
                  : "text-red-600"
              }`}
            >
              {sessionStatus === "active"
                ? "Berlangsung"
                : "Berakhir"}
            </span>
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          {sessionStatus === "active" ? (
            <button
              type="button"
              onClick={handleEndSession}
              className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Akhiri Sesi Wisuda
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStartSession}
              className="rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800"
            >
              Mulai Sesi Wisuda
            </button>
          )}

          <button
            type="button"
            onClick={handleResetParking}
            disabled={sessionStatus !== "ended"}
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:text-gray-400"
          >
            Reset Data Parkir
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-gray-500">
          Akhiri sesi setelah kegiatan wisuda selesai. Reset data
          parkir untuk mengembalikan seluruh status ke kondisi awal,
          kemudian mulai kembali sesi jika diperlukan.
        </p>
      </section>

      {/* Modal Konfirmasi */}
      {confirmation && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 px-4 py-6"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setConfirmation(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirmation-title"
            aria-describedby="confirmation-message"
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="text-center">
              <h2
                id="confirmation-title"
                className="text-lg font-bold text-gray-900"
              >
                {confirmation.title}
              </h2>

              <p
                id="confirmation-message"
                className="mt-2 text-sm leading-relaxed text-gray-500"
              >
                {confirmation.message}
              </p>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => setConfirmation(null)}
                className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleConfirmAction}
                className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition ${
                  confirmation.action === "end"
                    ? "bg-red-600 hover:bg-red-700"
                    : confirmation.action === "reset"
                    ? "bg-orange-600 hover:bg-orange-700"
                    : "bg-green-700 hover:bg-green-800"
                }`}
              >
                {confirmation.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;