import { useState } from "react";
import { useParking } from "../context/ParkingContext";
import { statusLabel } from "../utils/status";
import { formatDateTime } from "../utils/time";

const actions = {
  status: "Ubah status",
  reset: "Reset status",
  create: "Lokasi ditambahkan",
  edit: "Data lokasi diubah",
  photo: "Foto diubah",
};
const vehicles = [
  ["Mobil", "carStatus", "carCount"],
  ["Motor", "motorcycleStatus", "motorCount"],
];
const describe = (state, status, count) =>
  statusLabel(state[status]) +
  (state[count] === "" ? "" : ` (± ${state[count]})`);

// Riwayat satu lokasi
function HistoryList({ parkingId }) {
  const { history } = useParking();
  const [limit, setLimit] = useState(10);
  const entries = history.filter((entry) => entry.parkingId === parkingId);

  if (!entries.length) {
    return <p className="text-sm text-muted">Belum ada riwayat.</p>;
  }

  return (
    <>
      <ul className="divide-y divide-line text-sm">
        {entries.slice(0, limit).map((entry) => (
          <li key={entry.id} className="space-y-1 py-3 break-words">
            <p className="font-semibold text-ink">
              {actions[entry.action] ?? "Pembaruan"} · {entry.by?.name}
              {entry.by?.role === "admin" ? " (Admin)" : " (Petugas)"}
            </p>
            <p className="text-xs text-muted">{formatDateTime(entry.at)}</p>
            {entry.next &&
              vehicles.map(([label, status, count]) => (
                <p key={label} className="text-muted">
                  {label}: {describe(entry.prev, status, count)} →{" "}
                  {describe(entry.next, status, count)}
                </p>
              ))}
            {entry.next?.reason && (
              <p className="text-muted">Alasan: {entry.next.reason}</p>
            )}
            {entry.next?.statusNote && (
              <p className="text-muted">Catatan: {entry.next.statusNote}</p>
            )}
          </li>
        ))}
      </ul>
      {entries.length > limit && (
        <button
          type="button"
          onClick={() => setLimit(limit + 10)}
          className="btn btn-neutral mt-3"
        >
          Tampilkan lebih banyak
        </button>
      )}
    </>
  );
}

export default HistoryList;
