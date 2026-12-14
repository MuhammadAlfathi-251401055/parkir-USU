import Distance from "../../components/Distance";
import StatusList from "../../components/StatusList";
import { Link } from "react-router-dom";
import { useParking } from "../../context/ParkingContext";

const steps = [
  [
    "Buka Halaman Beranda",
    "Lihat ringkasan kondisi parkir dan informasi lokasi yang tersedia.",
  ],
  [
    "Pilih Lokasi Parkir",
    "Buka halaman Lokasi untuk melihat pilihan tempat parkir beserta status mobil dan motor.",
  ],
  [
    "Periksa Status Kendaraan",
    "Perhatikan apakah area parkir tersedia, hampir penuh, atau penuh sesuai jenis kendaraan.",
  ],
  [
    "Lihat Detail Lokasi",
    "Buka detail lokasi untuk melihat jarak, petunjuk akses, dan waktu pembaruan status.",
  ],
];

function AccessGuide() {
  const { parkingList } = useParking();

  return (
    <div className="space-y-6">
      {/* Header */}
      <section>
        <h1 className="text-2xl font-bold text-brand">Panduan Akses</h1>

        <p className="mt-2 text-sm text-muted">
          Cara menggunakan Parkir USU untuk menemukan lokasi parkir selama
          kegiatan wisuda.
        </p>
      </section>

      {/* Langkah penggunaan */}
      <section className="card">
        <h2 className="text-lg font-bold text-ink">Cara Penggunaan</h2>

        <ol className="mt-4 list-decimal space-y-4 pl-5 marker:font-semibold marker:text-brand">
          {steps.map(([title, text]) => (
            <li key={title}>
              <h3 className="font-semibold text-ink">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Keterangan status */}
      <section className="card">
        <h2 className="mb-4 text-lg font-bold text-ink">
          Keterangan Status Parkir
        </h2>

        <StatusList />
      </section>

      {/* Daftar lokasi */}
      <section className="card">
        <h2 className="text-lg font-bold text-ink">Lokasi Parkir</h2>

        <ul className="mt-2 divide-y divide-line">
          {parkingList.map((parking) => (
            <li key={parking.id}>
              <Link
                to={`/parking/${parking.id}`}
                className="flex min-h-14 items-center justify-between gap-3 py-3 hover:text-brand"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-ink">
                    {parking.name}
                  </span>
                  <span className="mt-1 block text-xs text-muted">
                    <Distance parking={parking} />
                  </span>
                </span>

                <span className="shrink-0 text-sm font-semibold text-brand">
                  Lihat detail
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default AccessGuide;
