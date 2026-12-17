import { useNavigate } from "react-router-dom";
import { useParking } from "../../context/ParkingContext";
import ParkingCard from "../../components/ParkingCard";
import LocationControl from "../../components/LocationControl";
import PageHeader from "../../components/PageHeader";
import { USABLE } from "../../utils/status";

function Home() {
  const { parkingList } = useParking();
  const navigate = useNavigate();

  const usableCar = parkingList.filter((parking) =>
    USABLE.includes(parking.carStatus),
  ).length;

  const usableMotorcycle = parkingList.filter((parking) =>
    USABLE.includes(parking.motorcycleStatus),
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader title="Selamat Datang" />

      {/* Ringkasan */}
      <section>
        <h2 className="mb-3 text-lg font-bold text-ink">
          Ringkasan Parkir
        </h2>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-line bg-sand p-4">
            <p className="text-sm font-medium text-ink">Mobil Bisa Dipakai</p>
            <p className="mt-2 text-3xl font-bold text-brand-dark">{usableCar}</p>
            <p className="mt-1 text-sm text-ink">
              Dari {parkingList.length} lokasi
            </p>
          </div>

          <div className="rounded-lg border border-line bg-sand p-4">
            <p className="text-sm font-medium text-ink">Motor Bisa Dipakai</p>
            <p className="mt-2 text-3xl font-bold text-brand-dark">
              {usableMotorcycle}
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
          <h2 className="text-lg font-bold text-ink">Lokasi Parkir</h2>

          <button
            type="button"
            onClick={() => navigate("/parking")}
            className="btn btn-outline shrink-0"
          >
            Lihat Semua
          </button>
        </div>

        <div className="mb-4">
          <LocationControl />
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
