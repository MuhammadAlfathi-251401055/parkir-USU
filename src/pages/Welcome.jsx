import { Link } from "react-router-dom";
import SessionStatus from "../components/SessionStatus";

function Welcome() {
  return (
    <main className="h-dvh overflow-y-auto bg-paper [scrollbar-gutter:stable]">
      <div className="flex min-h-full items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">
          {/* Identitas */}
          <section className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-brand">Parkir USU</h1>

            <p className="mt-3 text-sm leading-relaxed text-muted">
              Informasi lokasi parkir selama kegiatan wisuda Universitas Sumatera
              Utara.
            </p>
            <div className="mt-4 flex min-h-8 justify-center">
              <SessionStatus />
            </div>
          </section>

          {/* Pilihan pengguna */}
          <section className="space-y-3">
            <Link to="/home" className="btn btn-primary w-full flex-col py-3">
              <span className="text-lg">Cari Parkir</span>
              <span className="text-xs font-normal">
                Lihat informasi lokasi parkir
              </span>
            </Link>

            <Link to="/login" className="btn btn-neutral w-full flex-col py-3">
              <span className="text-lg">Login Petugas / Admin</span>
              <span className="text-xs font-normal text-muted">
                Masuk menggunakan akun khusus
              </span>
            </Link>
          </section>

          <p className="mt-6 text-center">
            <Link
              to="/privacy"
              className="inline-flex min-h-11 items-center text-sm font-semibold text-brand underline"
            >
              Privasi &amp; Persetujuan
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export default Welcome;
