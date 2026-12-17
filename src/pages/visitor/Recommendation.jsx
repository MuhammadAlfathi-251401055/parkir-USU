import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PageHeader from "../../components/PageHeader";
import StatusBadge from "../../components/StatusBadge";
import UpdateInfo from "../../components/UpdateInfo";
import { useParking } from "../../context/ParkingContext";
import { GRADUATION_VENUE } from "../../config";
import { formatDistance, mapsUrl } from "../../utils/geo";
import { recommend } from "../../utils/recommend";

// Parkir terdekat dari gedung wisuda
function Recommendation() {
  const { parkingList } = useParking();
  const [params, setParams] = useSearchParams();
  const vehicle = params.get("kendaraan") === "mobil" ? "car" : "motorcycle";
  const { results, excluded } = useMemo(
    () => recommend(parkingList, GRADUATION_VENUE, vehicle),
    [parkingList, vehicle],
  );

  const setVehicle = (value) => setParams({ kendaraan: value }, { replace: true });

  const count = vehicle === "car" ? "carCount" : "motorCount";

  return (
    <div className="space-y-6">
      <section>
        <PageHeader title="Parkir Terdekat" />
        <p className="mt-2 text-sm text-muted">
          Diurutkan dari jarak garis lurus ke {GRADUATION_VENUE.name}, tempat wisuda.
          Jarak lewat jalan bisa lebih jauh.
        </p>
      </section>

      <label className="block text-sm font-medium text-muted sm:max-w-xs">
        Kendaraan
        <select
          value={vehicle === "car" ? "mobil" : "motor"}
          onChange={(event) => setVehicle(event.target.value)}
          className="field"
        >
          <option value="motor">Motor</option>
          <option value="mobil">Mobil</option>
        </select>
      </label>

      {!results.length && (
        <p className="card text-sm text-muted">
          Tidak ada lokasi parkir yang bisa dipakai saat ini.
        </p>
      )}

      <ol className="space-y-4">
        {results.map(({ parking, status, meters }, index) => (
          <li key={parking.id} className="card space-y-3">
            <div className="flex items-start justify-between gap-3">
              <h2 className="min-w-0 font-bold wrap-break-word text-ink">
                {index + 1}. {parking.name}
              </h2>
              <p className="shrink-0 font-semibold text-brand">
                {meters < 30 ? "Di lokasi acara" : `± ${formatDistance(meters)}`}
              </p>
            </div>
            <StatusBadge status={status} />
            <UpdateInfo parking={parking} />
            {parking[count] !== undefined && parking[count] !== "" && (
              <p className="text-sm text-muted">± {parking[count]} kendaraan terparkir</p>
            )}
            {(parking.statusNote || parking.notes) && (
              <p className="text-sm wrap-break-word text-muted">
                {parking.statusNote || parking.notes}
              </p>
            )}
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link to={`/parking/${parking.id}`} className="btn btn-outline">
                Detail lokasi
              </Link>
              <a
                href={mapsUrl(parking)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                Arahkan via Google Maps
              </a>
            </div>
          </li>
        ))}
      </ol>

      {excluded.length > 0 && (
        <section className="card">
          <h2 className="font-bold text-ink">Tidak direkomendasikan</h2>
          <ul className="mt-2 divide-y divide-line">
            {excluded.map(({ parking, why }) => (
              <li key={parking.id} className="py-3 text-sm wrap-break-word">
                <Link
                  to={`/parking/${parking.id}`}
                  className="inline-flex min-h-11 items-center font-semibold text-brand"
                >
                  {parking.name}
                </Link>
                <p className="text-muted">
                  {why}
                  {parking.reason && ` · Alasan: ${parking.reason}`}
                </p>
                <div className="mt-1">
                  <UpdateInfo parking={parking} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default Recommendation;
