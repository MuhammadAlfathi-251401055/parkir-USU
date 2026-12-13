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
        <p className="text-2xl font-bold text-green-700">
          Informasi Lokasi Parkir
        </p>

        <p className="mt-2 text-sm text-gray-500">
          Pilih lokasi untuk melihat informasi parkir lebih lengkap.
        </p>
      </section>

      {/* Daftar lokasi */}
      <section className="space-y-4">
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