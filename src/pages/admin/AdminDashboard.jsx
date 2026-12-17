import { useState } from "react";
import { useParking } from "../../context/ParkingContext";
import VehicleStatus from "../../components/VehicleStatus";
import StatusForm from "../../components/StatusForm";
import UpdateInfo from "../../components/UpdateInfo";
import HistoryList from "../../components/HistoryList";
import ConfirmDialog from "../../components/ConfirmDialog";

// Kartu satu lokasi: panel ubah status dan riwayat
function LocationCard({ parking }) {
  const [panel, setPanel] = useState(null);
  const [notice, setNotice] = useState("");

  const toggle = (name) => {
    setNotice("");
    setPanel((current) => (current === name ? null : name));
  };

  const handleSaved = (response) => {
    setPanel(null);
    setNotice(response.message);
  };

  const tab = (name) =>
    `btn ${panel === name ? "btn-primary" : "btn-outline"}`;

  return (
    <article className="rounded-lg border border-line p-4">
      <div className="mb-4">
        <h3 className="font-semibold text-ink">{parking.name}</h3>
      </div>

      <VehicleStatus parking={parking} />

      <div className="mt-3 space-y-1 border-t border-line pt-3">
        <UpdateInfo parking={parking} />

        <div className="flex justify-between gap-3 text-xs">
          <span className="text-muted">Pembaruan oleh</span>
          <span className="min-w-0 wrap-break-word text-right font-medium text-ink">
            {parking.officer || "Belum ada petugas"}
          </span>
        </div>
      </div>

      {notice && (
        <p role="status" className="mt-3 text-sm text-brand">
          {notice}
        </p>
      )}

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          aria-expanded={panel === "status"}
          onClick={() => toggle("status")}
          className={tab("status")}
        >
          Ubah status
        </button>

        <button
          type="button"
          aria-expanded={panel === "history"}
          onClick={() => toggle("history")}
          className={tab("history")}
        >
          Riwayat
        </button>
      </div>

      {panel === "status" && (
        <div className="mt-4 border-t border-line pt-4">
          <StatusForm
            parking={parking}
            onSaved={handleSaved}
            onCancel={() => setPanel(null)}
          />
        </div>
      )}

      {panel === "history" && (
        <div className="mt-4 border-t border-line pt-2">
          <HistoryList parkingId={parking.id} />
        </div>
      )}
    </article>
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

  const [confirmation, setConfirmation] = useState(null);
  const [error, setError] = useState("");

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
      message: "Semua lokasi menjadi Kosong dan Belum diperbarui. Jumlah kendaraan, catatan, dan foto lokasi dihapus.",
      confirmText: "Ya, Reset Status",
      action: "reset",
    });
  };

  const handleConfirmAction = async () => {
    if (!confirmation) return;

    const actions = {
      end: endGraduationSession,
      start: startGraduationSession,
      reset: resetParkingData,
    };
    setConfirmation(null);
    const result = await actions[confirmation.action]();
    setError(result.success ? "" : result.message);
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
            <LocationCard key={parking.id} parking={parking} />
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

        <p className="mt-3 text-xs leading-relaxed text-muted">
          Akhiri sesi setelah kegiatan wisuda selesai. Reset status parkir
          untuk mengosongkan semua lokasi, kemudian mulai kembali sesi jika
          diperlukan.
        </p>
        {error && (
          <p role="alert" className="mt-3 text-sm font-medium text-danger">
            {error}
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
