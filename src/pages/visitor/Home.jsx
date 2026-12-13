import { useNavigate } from "react-router-dom";
import { useParking } from "../../context/ParkingContext";
import ParkingCard from "../../components/ParkingCard";

function Home() {
  const { parkingList } = useParking();
  const navigate = useNavigate();

  const availableCar = parkingList.filter(
    (parking) => parking.carStatus === "available"
  ).length;

  const availableMotorcycle = parkingList.filter(
    (parking) => parking.motorcycleStatus === "available"
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section>
        <p className="text-2xl font-bold text-green-700">
          Selamat Datang
        </p>

        <p className="mt-2 text-sm text-gray-500">
          Temukan informasi lokasi dan kondisi parkir di sekitar
          Auditorium USU.
        </p>
      </section>

      {/* Ringkasan */}
      <section>
        <h2 className="mb-3 text-lg font-bold text-gray-900">
          Ringkasan Parkir
        </h2>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="text-sm text-gray-500">Mobil Tersedia</p>
            <p className="mt-2 text-3xl font-bold text-green-700">
              {availableCar}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Dari {parkingList.length} lokasi
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="text-sm text-gray-500">Motor Tersedia</p>
            <p className="mt-2 text-3xl font-bold text-green-700">
              {availableMotorcycle}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Dari {parkingList.length} lokasi
            </p>
          </div>
        </div>
      </section>

      {/* Lokasi parkir */}
      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Lokasi Parkir
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Kondisi terbaru setiap lokasi.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/parking")}
            className="shrink-0 text-sm font-semibold text-green-700 hover:text-green-800"
          >
            Lihat Semua
          </button>
        </div>

        <div className="space-y-4">
          {parkingList.map((parking) => (
            <ParkingCard
              key={parking.id}
              parking={parking}
              onClick={() => navigate(`/parking/${parking.id}`)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;