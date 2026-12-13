import { Link } from "react-router-dom";
import { useParking } from "../../context/ParkingContext";

function AccessGuide() {
  const { parkingList } = useParking();

  return (
    <div className="space-y-6">
      {/* Header */}
      <section>
        <p className="text-2xl font-bold text-green-700">
          Panduan Akses
        </p>

        <p className="mt-2 text-sm text-gray-500">
          Panduan menggunakan Parking USU untuk menemukan lokasi
          parkir selama kegiatan wisuda.
        </p>
      </section>

      {/* Langkah penggunaan */}
      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-gray-900">
          Cara Menggunakan Parking USU
        </h2>

        <div className="mt-5 space-y-5">
          <div className="flex gap-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-100 font-bold text-green-700">
              1
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">
                Buka Halaman Beranda
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-gray-600">
                Lihat ringkasan kondisi parkir dan informasi lokasi
                yang tersedia.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-100 font-bold text-green-700">
              2
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">
                Pilih Lokasi Parkir
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-gray-600">
                Buka halaman Lokasi untuk melihat lima pilihan
                tempat parkir beserta status mobil dan motor.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-100 font-bold text-green-700">
              3
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">
                Periksa Status Kendaraan
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-gray-600">
                Perhatikan apakah area parkir tersedia, hampir penuh,
                atau penuh sesuai jenis kendaraan.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-100 font-bold text-green-700">
              4
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">
                Lihat Detail Lokasi
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-gray-600">
                Buka detail lokasi untuk melihat jarak, perkiraan
                waktu berjalan kaki, petunjuk akses, dan waktu
                pembaruan status.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Keterangan status */}
      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-gray-900">
          Keterangan Status Parkir
        </h2>

        <div className="mt-4 space-y-4">
          <div className="flex items-start gap-3">
            <span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-green-500" />
            <div>
              <h3 className="text-sm font-semibold text-gray-900">
                Tersedia
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                Lokasi masih memiliki ketersediaan parkir.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-orange-500" />
            <div>
              <h3 className="text-sm font-semibold text-gray-900">
                Hampir Penuh
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                Ketersediaan parkir mulai terbatas.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-red-500" />
            <div>
              <h3 className="text-sm font-semibold text-gray-900">
                Penuh
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                Lokasi tidak tersedia untuk jenis kendaraan tersebut.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Daftar lokasi */}
      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-gray-900">
          Lokasi Parkir
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Berikut lokasi yang dapat dipilih pengunjung.
        </p>

        <div className="mt-4 divide-y divide-gray-100">
          {parkingList.map((parking) => (
            <Link
              key={parking.id}
              to={`/parking/${parking.id}`}
              className="flex items-center justify-between gap-3 py-3 hover:text-green-700"
            >
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  {parking.name}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {parking.distance} meter · {parking.walkingTime} menit berjalan kaki
                </p>
              </div>

              <span className="shrink-0 text-sm font-semibold text-green-700">
                Detail →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export default AccessGuide;