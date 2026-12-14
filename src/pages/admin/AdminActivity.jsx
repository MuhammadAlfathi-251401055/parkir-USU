import { ACTION_LABELS, useActivity } from "../../utils/activity";
import { formatDateTime } from "../../utils/time";

const roleLabel = (by) =>
  by.role === "officer" ? "Petugas" : by.level === "super" ? "Super Admin" : "Admin";

// Log aktivitas lokal (khusus Super Admin)
function AdminActivity() {
  const entries = useActivity();

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-bold text-ink">Log Aktivitas</h1>
        <p className="mt-2 text-sm text-muted">
          Catatan tersimpan di browser ini saja (maksimal 300 entri terbaru).
          Log ini bukan bukti audit: pemilik browser dapat mengubah atau
          menghapusnya, dan log dari perangkat lain tidak ikut tercatat.
        </p>
      </section>

      <ul className="divide-y divide-line rounded-lg border border-line bg-white">
        {entries.length === 0 && (
          <li className="p-4 text-sm text-muted">Belum ada aktivitas.</li>
        )}
        {entries.map((entry) => (
          <li key={entry.id} className="space-y-1 p-4 text-sm break-words">
            <p className="font-semibold text-ink">
              {ACTION_LABELS[entry.action] ?? entry.action}
              {entry.detail && (
                <span className="font-normal text-muted"> · {entry.detail}</span>
              )}
            </p>
            <p className="text-xs text-muted">
              {entry.by ? `${entry.by.name} (${roleLabel(entry.by)})` : "Belum login"}
              {" · "}
              {formatDateTime(entry.at)}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default AdminActivity;
