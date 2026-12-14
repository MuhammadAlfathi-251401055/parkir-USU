import { useNavigate } from "react-router-dom";
import { useParking } from "../../context/ParkingContext";
import ParkingCard from "../../components/ParkingCard";

function ParkingList() {
  const { parkingList } = useParking();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* Header */}
      <section>
        <h1 className="text-2xl font-bold text-brand">Informasi Lokasi Parkir</h1>

        <p className="mt-2 text-sm text-muted">
          Pilih lokasi untuk melihat informasi parkir lebih lengkap.
        </p>
      </section>

      {/* Daftar lokasi */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {parkingList.length === 0 && (
          <p className="text-sm text-muted">Belum ada lokasi parkir.</p>
        )}
        {parkingList.map((parking) => (
          <ParkingCard
            key={parking.id}
            parking={parking}
            onClick={() => navigate(`/parking/${parking.id}`)}
          />
        ))}
      </section>
    </div>
  );
}

export default ParkingList;
