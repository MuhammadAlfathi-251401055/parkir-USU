import { useState } from "react";
import { useParking } from "../../context/ParkingContext";
import { useAuth } from "../../context/AuthContext";
import VehicleStatus from "../../components/VehicleStatus";
import StatusForm from "../../components/StatusForm";
import UpdateInfo from "../../components/UpdateInfo";
import HistoryList from "../../components/HistoryList";
import ConfirmDialog from "../../components/ConfirmDialog";

// Riwayat baru dirender saat dibuka
function History({ parkingId }) {
  const [open, setOpen] = useState(false);
  return (
    <details onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="-ml-2 flex min-h-11 w-fit items-center rounded-lg px-2 text-sm font-semibold text-brand hover:bg-brand-soft">
        Riwayat
      </summary>
      {open && <HistoryList parkingId={parkingId} />}
    </details>
  );
}

const confirmClass = {
  end: "btn-danger",
  reset: "btn-warn",
  start: "btn-primary",
};

function AdminDashboard() {
  const {
    parkingList,
    sessionStatus,
    startGraduationSession,
    endGraduationSession,
    resetParkingData,
  } = useParking();

  const { isSuperAdmin } = useAuth();
  const [confirmation, setConfirmation] = useState(null);

  // Ringkasan kondisi parkir
  const totalLocations = parkingList.length;

  const availableCar = parkingList.filter((parking) =>
    ["empty", "available"].includes(parking.carStatus),
  ).length;

  const availableMotorcycle = parkingList.filter((parking) =>
    ["empty", "available"].includes(parking.motorcycleStatus),
  ).length;

  const fullLocations = parkingList.filter(
    (parking) =>
      ["full", "closed"].includes(parking.carStatus) &&
      ["full", "closed"].includes(parking.motorcycleStatus),
  ).length;

  // Konfirmasi tindakan administrator
  const handleEndSession = () => {
    setConfirmation({
      title: "Akhiri Sesi Wisuda?",
      message: "Petugas tidak bisa mengubah status parkir setelah sesi berakhir.",
      confirmText: "Ya, Akhiri Sesi",
      action: "end",
    });
  };

  const handleStartSession = () => {
    setConfirmation({
      title: "Mulai Sesi Wisuda?",
      message: "Petugas akan bisa memperbarui status parkir lagi.",
      confirmText: "Ya, Mulai Sesi",
      action: "start",
    });
  };

  const handleResetParking = () => {
    setConfirmation({
      title: "Reset Status Parkir?",
      message: "Semua lokasi akan diubah menjadi Kosong untuk mobil dan motor.",
      confirmText: "Ya, Reset Status",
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
        <h1 className="mt-1 text-2xl font-bold text-ink">Dashboard</h1>

        <p className="mt-2 text-sm text-muted">
          Pantau kondisi seluruh lokasi parkir dan kelola sesi wisuda.
        </p>
      </section>

      {/* Ringkasan */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card">
          <p className="text-sm text-muted">Total Lokasi</p>
          <p className="mt-2 text-3xl font-bold text-ink">
            {totalLocations}
          </p>
          <p className="mt-1 text-xs text-muted">Lokasi parkir terdaftar</p>
        </div>

        <div className="card">
          <p className="text-sm text-muted">Mobil Tersedia</p>
          <p className="mt-2 text-3xl font-bold text-brand">{availableCar}</p>
          <p className="mt-1 text-xs text-muted">
            Dari {totalLocations} lokasi
          </p>
        </div>

        <div className="card">
          <p className="text-sm text-muted">Motor Tersedia</p>
          <p className="mt-2 text-3xl font-bold text-brand">
            {availableMotorcycle}
          </p>
          <p className="mt-1 text-xs text-muted">
            Dari {totalLocations} lokasi
          </p>
        </div>

        <div className="card">
          <p className="text-sm text-muted">Tidak Bisa Dipakai</p>
          <p className="mt-2 text-3xl font-bold text-danger">
            {fullLocations}
          </p>
          <p className="mt-1 text-xs text-muted">Mobil dan motor</p>
        </div>
      </section>

      {/* Kondisi Lokasi Parkir */}
      <section className="card">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-ink">
            Kondisi Lokasi Parkir
          </h2>

          <p className="mt-1 text-sm text-muted">
            Status kendaraan dan informasi pembaruan setiap lokasi.
          </p>
        </div>

        <div className="grid items-start gap-4 lg:grid-cols-2">
          {parkingList.map((parking) => (
            <article
              key={parking.id}
              className="rounded-lg border border-line p-4"
            >
              <div className="mb-4">
                <h3 className="font-semibold text-ink">{parking.name}</h3>
              </div>

              <VehicleStatus parking={parking} />

              <div className="mt-3 space-y-1 border-t border-line pt-3">
                <UpdateInfo parking={parking} />

                <div className="flex justify-between gap-3 text-xs">
                  <span className="text-muted">Pembaruan oleh</span>
                  <span className="min-w-0 break-words text-right font-medium text-ink">
                    {parking.officer || "Belum ada petugas"}
                  </span>
                </div>
              </div>

              <details className="mt-3">
                <summary className="-ml-2 flex min-h-11 w-fit items-center rounded-lg px-2 text-sm font-semibold text-brand hover:bg-brand-soft">
                  Ubah status
                </summary>
                <div className="mt-3">
                  <StatusForm parking={parking} />
                </div>
              </details>

              <History parkingId={parking.id} />
            </article>
          ))}
        </div>
      </section>

      {/* Pengelolaan Sesi Wisuda */}
      <section className="card">
        <div className="mb-4">
          <h2 className="font-bold text-ink">Pengelolaan Sesi Wisuda</h2>

          <p className="mt-1 text-sm text-muted">
            Status sesi:
            <span
              className={`ml-2 font-semibold ${
                sessionStatus === "active" ? "text-brand" : "text-danger"
              }`}
            >
              {sessionStatus === "active" ? "Berlangsung" : "Berakhir"}
            </span>
          </p>
        </div>

        {isSuperAdmin ? (
        <div className="flex flex-col gap-2 sm:flex-row">
          {sessionStatus === "active" ? (
            <button
              type="button"
              onClick={handleEndSession}
              className="btn btn-danger"
            >
              Akhiri Sesi Wisuda
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStartSession}
              className="btn btn-primary"
            >
              Mulai Sesi Wisuda
            </button>
          )}

          <button
            type="button"
            onClick={handleResetParking}
            disabled={sessionStatus !== "ended"}
            className="btn btn-neutral"
          >
            Reset Status Parkir
          </button>
        </div>
        ) : (
          <p className="text-sm text-muted">
            Hanya Super Admin yang dapat mengakhiri sesi wisuda atau mereset
            status parkir.
          </p>
        )}

        {isSuperAdmin && (
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Akhiri sesi setelah kegiatan wisuda selesai. Reset status parkir
            untuk mengosongkan semua lokasi, kemudian mulai kembali sesi jika
            diperlukan.
          </p>
        )}
      </section>

      {/* Modal Konfirmasi */}
      {confirmation && (
        <ConfirmDialog
          title={confirmation.title}
          confirmText={confirmation.confirmText}
          tone={confirmClass[confirmation.action]}
          onCancel={() => setConfirmation(null)}
          onConfirm={handleConfirmAction}
        >
          <p>{confirmation.message}</p>
        </ConfirmDialog>
      )}
    </div>
  );
}

export default AdminDashboard;
