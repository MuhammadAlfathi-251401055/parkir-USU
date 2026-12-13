import { Link, useParams, Navigate } from "react-router-dom";
import { useParking } from "../../context/ParkingContext";
import StatusBadge from "../../components/StatusBadge";

function ParkingDetail() {
  const { id } = useParams();
  const { parkingList } = useParking();

  const parking = parkingList.find(
    (item) => item.id === Number(id)
  );

  // Jika lokasi tidak ditemukan
  if (!parking) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6 text-center shadow-sm">
        <h1 className="text-lg font-bold text-gray-900">
          Lokasi Tidak Ditemukan
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Lokasi parkir yang kamu cari tidak tersedia.
        </p>

        <Link
          to="/parking"
          className="mt-4 inline-block rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
        >
          Kembali ke Daftar Lokasi
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Navigasi kembali */}
      <Link
        to="/parking"
        className="inline-flex items-center gap-2 text-sm font-medium text-green-700 hover:text-green-800"
      >
        Kembali
      </Link>

      {/* Informasi lokasi */}
      <section>
        <p className="text-2xl font-bold text-green-700">
          Detail Lokasi Parkir
        </p>
        <h1></h1>
        <h1 className="mt-1 text-l font-bold text-gray-900">
          {parking.name}
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Informasi kondisi parkir dan akses menuju lokasi.
        </p>
      </section>

      {/* Jarak dan waktu */}
      <section className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">Jarak</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {parking.distance} m
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Dari titik acuan
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">Waktu Berjalan</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {parking.walkingTime} menit
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Perkiraan perjalanan
          </p>
        </div>
      </section>

      {/* Status kendaraan */}
      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-gray-900">
          Kondisi Parkir
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Status kendaraan berdasarkan pembaruan petugas.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-lg bg-gray-50 p-4">
            <p className="mb-3 text-sm font-semibold text-gray-700">
              Parkir Mobil
            </p>
            <StatusBadge status={parking.carStatus} />
          </div>

          <div className="rounded-lg bg-gray-50 p-4">
            <p className="mb-3 text-sm font-semibold text-gray-700">
              Parkir Motor
            </p>
            <StatusBadge status={parking.motorcycleStatus} />
          </div>
        </div>
      </section>

      {/* Petunjuk akses */}
      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-gray-900">
          Petunjuk Akses
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-gray-600">
          {parking.notes || "Belum tersedia petunjuk akses untuk lokasi ini."}
        </p>
      </section>

      {/* Informasi pembaruan */}
      <section className="rounded-xl border border-blue-200 bg-white p-4">
        <h2 className="font-semibold text-blue-900">
          Informasi Pembaruan
        </h2>

        <div className="mt-3 space-y-2 text-sm text-blue-800">
          <p>
            Petugas: {parking.officer || "Belum ditentukan"}
          </p>

          <p>
            Pembaruan terakhir: {parking.updatedAt || "Belum tersedia"}
          </p>
        </div>
      </section>
    </div>
  );
}

export default ParkingDetail;