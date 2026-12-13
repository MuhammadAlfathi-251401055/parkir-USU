import { Link } from "react-router-dom";

function Welcome() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-5 py-10">
      <div className="w-full max-w-md">
        {/* Identitas Website */}
        <section className="mb-10 text-center">

          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Parking <span className="text-green-700">USU</span>
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-gray-600">
            Selamat datang di layanan informasi lokasi parkir
            selama kegiatan wisuda Universitas Sumatera Utara.
          </p>
        </section>

        {/* Informasi Singkat */}
        <section className="mb-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-gray-900 text-center">
            Temukan Lokasi Parkir Anda
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            Periksa informasi ketersediaan parkir mobil dan motor
            dari lima lokasi yang tersedia. Pilih lokasi parkir
            untuk melihat informasi dan panduan aksesnya.
          </p>
        </section>

        {/* Pilihan Pengguna */}
        <section className="space-y-3">
          <Link
            to="/home"
            className="flex w-full justify-center rounded-xl bg-green-700 px-5 py-4 text-white shadow-sm transition hover:bg-green-800"
          >
            <div>
              <p className="font-semibold text-center text-l">
                Cari Parkir
              </p>
              <p className="mt-1 text-xs text-green-100 text-center">
                Lihat informasi lokasi parkir
              </p>
            </div>
          </Link>

          <Link
            to="/login"
            className="flex w-full items-center justify-center rounded-xl border border-gray-300 bg-white px-5 py-4 text-gray-800 transition hover:bg-gray-100"
          >
            <div>
              <p className="font-semibold text-center text-l">
                Login Petugas / Admin
              </p>
              <p className="mt-1 text-xs text-gray-500 text-center">
                Masuk menggunakan akun khusus
              </p>
            </div>
          </Link>
        </section>
      </div>
    </main>
  );
}

export default Welcome;