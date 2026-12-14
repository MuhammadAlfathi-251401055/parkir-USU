import { useParking } from "../../context/ParkingContext";
import { useAuth } from "../../context/AuthContext";
import PhotoInput from "../../components/PhotoInput";
import StatusForm from "../../components/StatusForm";
import VehicleStatus from "../../components/VehicleStatus";
import UpdateInfo from "../../components/UpdateInfo";

function OfficerDashboard() {
  const { parkingList, sessionStatus, updateParkingPhoto } = useParking();
  const { user } = useAuth();

  // Lokasi tugas petugas
  const parking = parkingList.find((item) => item.id === user?.parkingId);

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

      {/* Status lokasi tugas */}
      {parking ? (
        <section className="card space-y-4">
          <h2 className="font-bold text-ink">{parking.name}</h2>
          <VehicleStatus parking={parking} />
          <div className="text-xs text-muted">
            <UpdateInfo parking={parking} />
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
            onChange={(photo) => updateParkingPhoto(parking.id, photo)}
          />
        </section>
      )}
    </div>
  );
}

export default OfficerDashboard;
