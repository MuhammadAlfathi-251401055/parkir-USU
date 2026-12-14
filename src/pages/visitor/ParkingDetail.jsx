import { useParams } from "react-router-dom";
import BackLink from "../../components/BackLink";
import { useParking } from "../../context/ParkingContext";
import VehicleStatus from "../../components/VehicleStatus";
import Distance from "../../components/Distance";
import { embedUrl, mapsUrl } from "../../utils/geo";

function ParkingDetail() {
  const { id } = useParams();
  const { parkingList } = useParking();

  const parking = parkingList.find((item) => item.id === Number(id));

  // Lokasi tidak ditemukan
  if (!parking) {
    return (
      <div className="card text-center">
        <h1 className="text-lg font-bold text-ink">
          Lokasi Tidak Ditemukan
        </h1>

        <p className="mt-2 text-sm text-muted">
          Lokasi parkir yang kamu cari tidak tersedia.
        </p>

        <div className="mt-4">
          <BackLink to="/parking">Kembali ke Daftar Lokasi</BackLink>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Navigasi kembali */}
      <BackLink to="/parking">Kembali ke Daftar Lokasi</BackLink>

      {/* Informasi lokasi */}
      <section>
        <h1 className="text-2xl font-bold text-brand">{parking.name}</h1>

        <p className="mt-2 text-sm text-muted">
          Informasi kondisi parkir dan akses menuju lokasi.
        </p>
      </section>

      {/* Jarak dan arah */}
      <section className="card">
        <p className="text-sm text-muted">Jarak garis lurus</p>
        <p className="mt-2 text-lg font-bold text-ink">
          <Distance parking={parking} />
        </p>
        <a
          href={mapsUrl(parking)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary mt-4 w-full sm:w-fit"
        >
          Arahkan via Google Maps
        </a>
      </section>

      {/* Pratinjau lokasi */}
      <section className="overflow-hidden rounded-lg border border-line">
        <iframe
          title={`Pratinjau satelit ${parking.name}`}
          src={embedUrl(parking)}
          className="block h-64 w-full border-0 sm:h-80"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </section>

      {/* Status kendaraan */}
      <section className="card">
        <h2 className="text-lg font-bold text-ink">Kondisi Parkir</h2>

        <p className="mt-1 text-sm text-muted">
          Status kendaraan berdasarkan pembaruan petugas.
        </p>

        <div className="mt-4">
          <VehicleStatus parking={parking} />
        </div>
      </section>

      {/* Petunjuk akses */}
      <section className="card">
        <h2 className="text-lg font-bold text-ink">Petunjuk Akses</h2>

        <p className="mt-3 text-sm leading-relaxed text-muted">
          {parking.notes || "Belum tersedia petunjuk akses untuk lokasi ini."}
        </p>
      </section>

      {/* Informasi pembaruan */}
      <section className="rounded-lg border border-mist-dark bg-white p-4">
        <h2 className="font-semibold text-ink">Informasi Pembaruan</h2>

        <div className="mt-3 space-y-2 text-sm text-ink">
          <p>Pembaruan oleh: {parking.officer || "Belum ada"}</p>

          <p>Pembaruan terakhir: {parking.updatedAt || "Belum tersedia"}</p>
        </div>
      </section>
    </div>
  );
}

export default ParkingDetail;
