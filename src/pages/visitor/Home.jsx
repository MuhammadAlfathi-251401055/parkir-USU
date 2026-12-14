import { useNavigate } from "react-router-dom";
import { useParking } from "../../context/ParkingContext";
import ParkingCard from "../../components/ParkingCard";

function Home() {
  const { parkingList } = useParking();
  const navigate = useNavigate();

  const availableCar = parkingList.filter((parking) =>
    ["empty", "available"].includes(parking.carStatus),
  ).length;

  const availableMotorcycle = parkingList.filter((parking) =>
    ["empty", "available"].includes(parking.motorcycleStatus),
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section>
        <h1 className="text-2xl font-bold text-brand">Selamat Datang</h1>

        <p className="mt-2 text-sm text-muted">
          Temukan informasi lokasi dan kondisi parkir di sekitar Auditorium USU.
        </p>
      </section>

      {/* Ringkasan */}
      <section>
        <h2 className="mb-3 text-lg font-bold text-ink">
          Ringkasan Parkir
        </h2>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-line bg-sand p-4">
            <p className="text-sm font-medium text-ink">Mobil Tersedia</p>
            <p className="mt-2 text-3xl font-bold text-brand-dark">{availableCar}</p>
            <p className="mt-1 text-sm text-ink">
              Dari {parkingList.length} lokasi
            </p>
          </div>

          <div className="rounded-lg border border-line bg-sand p-4">
            <p className="text-sm font-medium text-ink">Motor Tersedia</p>
            <p className="mt-2 text-3xl font-bold text-brand-dark">
              {availableMotorcycle}
            </p>
            <p className="mt-1 text-sm text-ink">
              Dari {parkingList.length} lokasi
            </p>
          </div>
        </div>
      </section>

      {/* Lokasi parkir */}
      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-ink">Lokasi Parkir</h2>
            <p className="mt-1 text-sm text-muted">
              Kondisi terbaru setiap lokasi.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/parking")}
            className="btn btn-outline shrink-0"
          >
            Lihat Semua
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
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
