import { ACTION_LABELS, useActivity } from "../../utils/activity";
import { formatDateTime } from "../../utils/time";

const roleLabel = (by) =>
  by.role === "officer" ? "Petugas" : "Admin";

// Log aktivitas dari database Supabase
function AdminActivity() {
  const entries = useActivity();

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-bold text-ink">Log Aktivitas</h1>
        <p className="mt-2 text-sm text-muted">
          Catatan aktivitas tersimpan di database dan dapat dilihat dari
          perangkat lain. Log menampilkan maksimal 300 aktivitas terbaru.
          Data yang ditampilkan merupakan catatan aktivitas aplikasi,
          bukan bukti audit yang tidak dapat diubah.
        </p>
      </section>

      <ul className="divide-y divide-line rounded-lg border border-line bg-white">
        {entries.length === 0 && (
          <li className="p-4 text-sm text-muted">
            Belum ada aktivitas.
          </li>
        )}

        {entries.map((entry) => (
          <li
            key={entry.id}
            className="space-y-1 p-4 text-sm wrap-break-words"
          >
            <p className="font-semibold text-ink">
              {ACTION_LABELS[entry.action] ?? entry.action}

              {entry.detail && (
                <span className="font-normal text-muted">
                  {" · "}
                  {entry.detail}
                </span>
              )}
            </p>

            <p className="text-xs text-muted">
              {entry.by
                ? `${entry.by.name} (${roleLabel(entry.by)})`
                : "Belum login"}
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