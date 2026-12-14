import { Link, useParams } from "react-router-dom";
import ConsentPrompt from "../../components/ConsentPrompt";
import { useConsentStatus } from "../../hooks/useConsent";
import BackLink from "../../components/BackLink";
import { useParking } from "../../context/ParkingContext";
import VehicleStatus from "../../components/VehicleStatus";
import Distance from "../../components/Distance";
import UpdateInfo from "../../components/UpdateInfo";
import { embedUrl, isValidPoint, mapsUrl } from "../../utils/geo";
import { statusLabel } from "../../utils/status";

function ParkingDetail() {
  const { id } = useParams();
  const { parkingList, history } = useParking();
  const mapsStatus = useConsentStatus("maps");

  const parking = parkingList.find((item) => item.id === Number(id));

  // Lokasi tidak ditemukan
  if (!parking) {
    return (
      <div className="card text-center">
        <h1 className="text-lg font-bold text-ink">
          Lokasi Tidak Ditemukan
        </h1>

        <p className="mt-2 text-sm text-muted">
          Lokasi parkir yang Anda cari tidak tersedia.
        </p>

        <div className="mt-4">
          <BackLink to="/parking">Kembali ke Daftar Lokasi</BackLink>
        </div>
      </div>
    );
  }

  // Perubahan status terakhir
  const latest = history.find(
    (entry) => entry.parkingId === parking.id && entry.next,
  );
  const changes = latest
    ? [
        ["Mobil", "carStatus"],
        ["Motor", "motorcycleStatus"],
      ].filter(([, key]) => latest.prev[key] !== latest.next[key])
    : [];
  const located = isValidPoint(parking);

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

      {/* Informasi pembaruan */}
      <section className="rounded-lg border border-mist-dark bg-white p-4">
        <h2 className="font-semibold text-ink">Informasi Pembaruan</h2>

        <div className="mt-3 space-y-2 text-sm text-ink">
          <UpdateInfo parking={parking} />
          <p>Pembaruan oleh: {parking.officer || "Belum ada"}</p>
          {changes.map(([label, key]) => (
            <p key={key}>
              {label}: {statusLabel(latest.prev[key])} →{" "}
              {statusLabel(latest.next[key])}
            </p>
          ))}
        </div>
      </section>

      {/* Jarak dan arah */}
      <section className="card">
        <h2 className="font-semibold text-ink">Jarak dari posisi Anda</h2>
        <p className="mt-2 text-sm text-muted">
          <Distance parking={parking} />
        </p>
        {located && (
          <a
            href={mapsUrl(parking)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary mt-4 w-full sm:w-fit"
          >
            Arahkan via Google Maps
          </a>
        )}
      </section>

      {/* Petunjuk akses */}
      <section className="card">
        <h2 className="text-lg font-bold text-ink">Petunjuk Akses</h2>

        <p className="mt-3 text-sm leading-relaxed text-muted">
          {parking.notes || "Belum tersedia petunjuk akses untuk lokasi ini."}
        </p>
      </section>

      {/* Pratinjau lokasi */}
      {located && mapsStatus !== "granted" && (
        <>
          <ConsentPrompt id="maps" />
          {mapsStatus !== "unset" && (
            <p className="card text-sm text-muted">
              Pratinjau Google Maps tidak ditampilkan karena Anda belum
              menyetujuinya. Ubah pilihan di{" "}
              <Link to="/privacy" className="font-semibold text-brand underline">
                Privasi &amp; Persetujuan
              </Link>
              .
            </p>
          )}
        </>
      )}
      {located && mapsStatus === "granted" && (
        <section className="overflow-hidden rounded-lg border border-line">
          <iframe
            title={`Pratinjau satelit ${parking.name}`}
            src={embedUrl(parking)}
            className="block h-64 w-full border-0 sm:h-80"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </section>
      )}
    </div>
  );
}

export default ParkingDetail;
