import { useState } from "react";
import {
  ACTION_LABELS,
  CATEGORIES,
  categoryOf,
  useActivity,
} from "../../utils/activity";
import { formatDateTime } from "../../utils/time";

const PAGE_SIZES = [10, 25, 50, 0];

const roleLabel = (by) =>
  by.role === "officer" ? "Petugas" : "Admin";

const chip = (selected) =>
  `btn ${selected ? "btn-primary" : "btn-neutral"}`;

// Log aktivitas dari database Supabase
function AdminActivity() {
  const entries = useActivity();
  const [category, setCategory] = useState("all");
  const [size, setSize] = useState(25);
  const [page, setPage] = useState(1);

  const filtered =
    category === "all"
      ? entries
      : entries.filter((entry) => categoryOf(entry.action) === category);

  const count = (id) =>
    entries.filter((entry) => categoryOf(entry.action) === id).length;

  const pages = size ? Math.max(1, Math.ceil(filtered.length / size)) : 1;
  const current = Math.min(page, pages);
  const start = size ? (current - 1) * size : 0;
  const shown = size ? filtered.slice(start, start + size) : filtered;

  const pickCategory = (id) => {
    setCategory(id);
    setPage(1);
  };

  const pickSize = (value) => {
    setSize(Number(value));
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Judul */}
      <section>
        <h1 className="text-2xl font-bold text-ink">Log Aktivitas</h1>
        <p className="mt-2 text-sm text-muted">
          Catatan aktivitas aplikasi yang tersimpan di database dan bisa
          dilihat dari perangkat lain. Catatan ini bukan bukti audit yang
          tidak dapat diubah.
        </p>
      </section>

      {/* Kategori */}
      <section aria-label="Kategori aktivitas">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={category === "all"}
            onClick={() => pickCategory("all")}
            className={chip(category === "all")}
          >
            Semua ({entries.length})
          </button>

          {CATEGORIES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={category === item.id}
              onClick={() => pickCategory(item.id)}
              className={chip(category === item.id)}
            >
              {item.label} ({count(item.id)})
            </button>
          ))}
        </div>
      </section>

      {/* Jumlah per halaman */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
        <p>
          {filtered.length === 0
            ? "Tidak ada aktivitas"
            : size
              ? `Menampilkan ${start + 1}–${start + shown.length} dari ${filtered.length} aktivitas`
              : `Menampilkan semua ${filtered.length} aktivitas`}
        </p>

        <label className="flex items-center gap-2 font-medium">
          Tampilkan
          <select
            value={size}
            onChange={(event) => pickSize(event.target.value)}
            className="field mt-0 w-auto"
          >
            {PAGE_SIZES.map((value) => (
              <option key={value} value={value}>
                {value ? `${value} per halaman` : "Semua"}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Daftar */}
      <ul className="divide-y divide-line rounded-lg border border-line bg-white">
        {shown.length === 0 && (
          <li className="p-4 text-sm text-muted">
            Belum ada aktivitas.
          </li>
        )}

        {shown.map((entry) => (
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

      {/* Halaman */}
      {pages > 1 && (
        <nav
          aria-label="Halaman log"
          className="flex items-center justify-between gap-3"
        >
          <button
            type="button"
            disabled={current === 1}
            onClick={() => setPage(current - 1)}
            className="btn btn-neutral"
          >
            Sebelumnya
          </button>

          <p className="text-sm text-muted">
            Halaman {current} dari {pages}
          </p>

          <button
            type="button"
            disabled={current === pages}
            onClick={() => setPage(current + 1)}
            className="btn btn-neutral"
          >
            Berikutnya
          </button>
        </nav>
      )}
    </div>
  );
}

export default AdminActivity;
