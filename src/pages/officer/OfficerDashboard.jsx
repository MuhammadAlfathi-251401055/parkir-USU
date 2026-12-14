import { useState } from "react";
import { useParking } from "../../context/ParkingContext";
import { useAuth } from "../../context/AuthContext";
import PhotoInput from "../../components/PhotoInput";
import StatusForm from "../../components/StatusForm";
import VehicleStatus from "../../components/VehicleStatus";

function OfficerDashboard() {
  const {
    parkingList,
    sessionStatus,
    sendReport,
    notices,
    updateParkingPhoto,
  } = useParking();
  const { user } = useAuth();
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);

  // Pesan untuk petugas
  const inbox = notices.filter((item) =>
    ["all", String(user?.id)].includes(item.officerId),
  );

  // Lokasi tugas petugas
  const parking = parkingList.find((item) => item.id === user?.parkingId);

  const handleReport = (event) => {
    event.preventDefault();
    const sent = sendReport(message, user);
    setResult(sent);
    if (sent.success) setMessage("");
  };

  return (
    <div className="space-y-6">
      {/* Judul */}
      <section>
        <h1 className="text-2xl font-bold text-ink">Dashboard</h1>
        <p className="mt-2 text-sm text-muted">
          Selamat datang, {user?.name || "Petugas"}.
        </p>
      </section>

      {sessionStatus === "ended" && (
        <p className="rounded-lg border border-danger bg-red-50 p-4 text-sm text-danger">
          Sesi wisuda telah berakhir. Status parkir tidak dapat diubah.
        </p>
      )}

      {/* Pesan dari admin */}
      {inbox.length > 0 && (
        <section className="rounded-lg border border-mist-dark bg-mist-soft p-4">
          <h2 className="font-bold text-ink">Pesan dari admin</h2>
          <ul className="mt-2 max-h-48 space-y-3 overflow-y-auto">
            {inbox.map((notice) => (
              <li key={notice.id}>
                <p className="text-sm break-words text-ink">
                  {notice.message}
                </p>
                <p className="text-xs text-ink">{notice.createdAt}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Status lokasi tugas */}
      {parking ? (
        <section className="card space-y-4">
          <h2 className="font-bold text-ink">{parking.name}</h2>
          <VehicleStatus parking={parking} />
          <div className="text-xs text-muted">
            <p>Pembaruan terakhir: {parking.updatedAt}</p>
            <p>Pembaruan oleh: {parking.officer}</p>
          </div>
          <StatusForm parking={parking} disabled={sessionStatus !== "active"} />
        </section>
      ) : (
        <p className="rounded-lg border border-yellow-ink bg-yellow-50 p-4 text-sm text-yellow-ink">
          Akun Anda belum punya lokasi tugas. Hubungi admin.
        </p>
      )}

      {/* Foto lokasi */}
      {parking && (
        <section className="card">
          <h2 className="font-bold text-ink">Foto lokasi</h2>
          <PhotoInput
            value={parking.photo}
            onChange={(photo) => updateParkingPhoto(parking.id, photo, user)}
          />
        </section>
      )}

      {/* Pesan ke admin */}
      <form
        onSubmit={handleReport}
        className="card space-y-3"
      >
        <label className="block font-bold text-ink">
          Lapor masalah ke admin
          <textarea
            value={message}
            onChange={(event) => {
              setMessage(event.target.value);
              setResult(null);
            }}
            maxLength={500}
            rows={3}
            className="field mt-2 font-normal"
          />
        </label>
        {result && (
          <p
            role="status"
            className={`text-sm ${result.success ? "text-brand" : "text-danger"}`}
          >
            {result.message}
          </p>
        )}
        <button
          type="submit"
          className="btn btn-primary"
        >
          Kirim
        </button>
      </form>
    </div>
  );
}

export default OfficerDashboard;
