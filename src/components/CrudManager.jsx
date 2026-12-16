import { lazy, Suspense, useEffect, useRef, useState } from "react";
import ConfirmDialog from "./ConfirmDialog";
import ErrorBoundary from "./ErrorBoundary";
import PhotoInput from "./PhotoInput";

// Peta diunduh saat dibutuhkan
const LocationPicker = lazy(() => import("./LocationPicker"));

const rowButton = "min-h-11 rounded-lg px-3";

// Isian satu kolom form
function Field({ field, form, onChange }) {
  const value = form[field.name];
  const label =
    typeof field.label === "function" ? field.label(form) : field.label;

  if (field.render) return field.render(value, onChange);

  if (field.type === "image" || field.type === "location") {
    return (
      <div className="text-sm font-medium text-muted">
        {label}
        {field.type === "image" ? (
          <PhotoInput value={value} onChange={onChange} />
        ) : (
          <ErrorBoundary>
            <Suspense fallback={<p className="mt-1">Memuat peta…</p>}>
              <LocationPicker value={value} onChange={onChange} />
            </Suspense>
          </ErrorBoundary>
        )}
      </div>
    );
  }

  return (
    <label className="block text-sm font-medium text-muted">
      {label}
      {field.options ? (
        <select
          className="field"
          value={value ?? ""}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">Pilih…</option>
          {field.options.map(([option, text]) => (
            <option key={option} value={option}>
              {text}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={field.type || "text"}
          autoComplete={field.type === "password" ? "new-password" : "off"}
          maxLength={field.maxLength}
          className="field"
          value={value ?? ""}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </label>
  );
}

// Kelola data
function CrudManager({
  title,
  note,
  items,
  fields,
  emptyValues,
  onSave,
  onDelete,
  describe,
  mark = () => null,
  canAdd = true,
  canEdit = () => true,
  canDelete = () => true,
}) {
  const formRef = useRef(null);
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(null);

  const open = (values) => {
    setError("");
    setNotice("");
    setForm(values);
  };

  const opened = form ? (form.id ?? "new") : null;
  const editing = items.find((item) => item.id === form?.id);

  useEffect(() => {
    if (opened === null) return;

    formRef.current?.scrollIntoView({ block: "nearest" });
    formRef.current?.querySelector("input")?.focus({ preventScroll: true });
  }, [opened]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    setSaving(true);
    setError("");

    try {
      const result = await onSave(form);

      if (!result.success) {
        setError(result.message);
        return;
      }

      setForm(null);
      setNotice(result.message ?? "Perubahan disimpan.");
    } catch (err) {
      console.error("Gagal menyimpan data:", err);
      setError("Terjadi kesalahan saat menyimpan data.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!removing || saving) return;

    setSaving(true);
    setError("");

    try {
      const result = await onDelete(removing.id);

      if (!result?.success) {
        setNotice("");
        setError(result?.message ?? "Gagal menghapus data.");
        return;
      }

      if (form?.id === removing.id) {
        setForm(null);
      }

      setRemoving(null);
      setNotice(result.message ?? `"${removing.name}" berhasil dihapus.`);
    } catch (error) {
      console.error("Gagal menghapus data:", error);
      setError("Terjadi kesalahan saat menghapus data.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Judul */}
      <section>
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-ink">{title}</h1>

          {canAdd && (
            <button
              type="button"
              onClick={() => open(emptyValues)}
              className="btn btn-primary"
            >
              Tambah
            </button>
          )}
        </div>

        {note && <p className="mt-2 text-sm text-muted">{note}</p>}

        <p role="status" className="text-sm text-brand not-empty:mt-2">
          {notice}
        </p>
      </section>

      {/* Form */}
      {form && (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="card space-y-4"
        >
          <h2 className="text-lg font-bold wrap-break-words text-ink">
            {editing ? `Ubah ${editing.name}` : `Tambah ${title.toLowerCase()}`}
          </h2>

          {fields
            .filter((field) => !field.show || field.show(form))
            .map((field) => (
              <Field
                key={`${form.id}-${field.name}`}
                field={field}
                form={form}
                onChange={(value) => {
                  setError("");
                  setForm(
                    (current) =>
                      current && { ...current, [field.name]: value },
                  );
                }}
              />
            ))}

          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary flex-1 sm:flex-none"
            >
              {saving ? "Menyimpan…" : "Simpan"}
            </button>

            <button
              type="button"
              onClick={() => setForm(null)}
              disabled={saving}
              className="btn btn-neutral flex-1 sm:flex-none"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {/* Daftar */}
      <ul className="divide-y divide-line rounded-lg border border-line bg-white">
        {items.length === 0 && (
          <li className="p-4 text-sm text-muted">Belum ada data.</li>
        )}

        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-3 p-4"
          >
            <div className="min-w-0 wrap-break-words">
              <p className="text-sm font-semibold text-ink">
                {item.name}
                {mark(item) && (
                  <span className="font-normal text-muted">
                    {" "}
                    ({mark(item)})
                  </span>
                )}
              </p>

              <p className="mt-1 text-xs text-muted">{describe(item)}</p>
            </div>

            <div className="-mr-3 flex shrink-0 text-sm font-semibold">
              {canEdit(item) && (
                <button
                  type="button"
                  onClick={() => open({ ...item, password: "" })}
                  aria-label={`Ubah ${item.name}`}
                  className={`${rowButton} text-brand hover:bg-brand-soft`}
                >
                  Ubah
                </button>
              )}

              {canDelete(item) && (
                <button
                  type="button"
                  onClick={() => setRemoving(item)}
                  aria-label={`Hapus ${item.name}`}
                  className={`${rowButton} text-danger hover:bg-red-50`}
                >
                  Hapus
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      {error && !form && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      {removing && (
        <ConfirmDialog
          title={`Hapus "${removing.name}"?`}
          confirmText={saving ? "Menghapus..." : "Hapus"}
          onCancel={() => !saving && setRemoving(null)}
          onConfirm={handleDelete}
        >
          <p>Data yang sudah dihapus tidak bisa dikembalikan.</p>
        </ConfirmDialog>
      )}
    </div>
  );
}

export default CrudManager;