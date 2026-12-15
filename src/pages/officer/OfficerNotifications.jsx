import { useState } from "react";
import ConfirmDialog from "../../components/ConfirmDialog";
import { useNotifications } from "../../context/NotificationContext";
import { formatDateTime } from "../../utils/time";

// Notifikasi tersimpan sampai dihapus petugas
function OfficerNotifications() {
  const { items, remove, clear } = useNotifications();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleRemove = async (id) => {
    setError("");

    if (!(await remove(id))) setError("Notifikasi gagal dihapus. Coba lagi.");
  };

  const handleClear = async () => {
    if (busy) return;

    setBusy(true);
    setError("");

    const done = await clear();

    setBusy(false);

    if (done) {
      setConfirming(false);
    } else {
      setConfirming(false);
      setError("Notifikasi gagal dihapus. Coba lagi.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Judul */}
      <section>
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-ink">Notifikasi</h1>

          {items.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="btn btn-neutral"
            >
              Hapus semua
            </button>
          )}
        </div>

        <p className="mt-2 text-sm text-muted">
          Perubahan pada akun Anda oleh Admin tercatat di sini dan tetap
          tersimpan sampai Anda menghapusnya.
        </p>

        {error && (
          <p role="alert" className="mt-2 text-sm text-danger">
            {error}
          </p>
        )}
      </section>

      {/* Daftar */}
      <ul className="divide-y divide-line rounded-lg border border-line bg-white">
        {items.length === 0 && (
          <li className="p-4 text-sm text-muted">Belum ada notifikasi.</li>
        )}

        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-start justify-between gap-3 p-4"
          >
            <div className="min-w-0 space-y-1 wrap-break-words">
              <p className="text-sm font-semibold text-ink">{item.title}</p>
              <p className="text-sm text-muted">{item.body}</p>
              <p className="text-xs text-muted">
                {formatDateTime(item.created_at)}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleRemove(item.id)}
              aria-label={`Hapus notifikasi ${item.title}`}
              className="-mr-2 min-h-11 shrink-0 rounded-lg px-3 text-sm font-semibold text-danger hover:bg-red-50"
            >
              Hapus
            </button>
          </li>
        ))}
      </ul>

      {confirming && (
        <ConfirmDialog
          title="Hapus semua notifikasi?"
          confirmText={busy ? "Menghapus…" : "Hapus semua"}
          onCancel={() => {
            if (!busy) setConfirming(false);
          }}
          onConfirm={handleClear}
        >
          <p>Notifikasi yang sudah dihapus tidak bisa dikembalikan.</p>
        </ConfirmDialog>
      )}
    </div>
  );
}

export default OfficerNotifications;
