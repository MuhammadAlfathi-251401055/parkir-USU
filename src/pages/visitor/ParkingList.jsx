import { useNavigate } from "react-router-dom";
import { useParking } from "../../context/ParkingContext";
import ParkingCard from "../../components/ParkingCard";
import LocationControl from "../../components/LocationControl";
import PageHeader from "../../components/PageHeader";

function ParkingList() {
  const { parkingList } = useParking();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader title="Informasi Lokasi Parkir" />

      {/* Izin lokasi */}
      <LocationControl />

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
