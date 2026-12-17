import PageHeader from "../../components/PageHeader";
import StatusList from "../../components/StatusList";

// Langkah penggunaan aplikasi
const steps = [
  [
    "Buka Halaman Beranda",
    "Lihat ringkasan kondisi parkir dan informasi lokasi yang tersedia.",
  ],
  [
    "Cek Parkir Terdekat",
    "Buka halaman Terdekat lalu pilih motor atau mobil. Lokasi yang bisa dipakai diurutkan dari jarak garis lurus ke Auditorium USU, bukan dari posisi Anda. Cek juga waktu pembaruannya.",
  ],
  [
    "Pilih Lokasi Parkir",
    "Buka halaman Lokasi untuk melihat pilihan tempat parkir beserta status mobil dan motor. Tekan Aktifkan lokasi bila ingin melihat jarak dari posisi Anda.",
  ],
  [
    "Periksa Status Kendaraan",
    "Perhatikan status sesuai kendaraan Anda: Kosong, Tersedia, Hampir Penuh, Penuh, atau Ditutup.",
  ],
  [
    "Lihat Detail Lokasi",
    "Buka detail lokasi untuk melihat jarak, petunjuk akses, dan waktu pembaruan status.",
  ],
];

function AccessGuide() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <section>
        <PageHeader title="Panduan Akses" />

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
    </div>
  );
}

export default AccessGuide;
