import { useState } from "react";
import LocationPicker from "./LocationPicker";
import PhotoInput from "./PhotoInput";

// Kelola data
function CrudManager({
  title,
  items,
  fields,
  emptyValues,
  onSave,
  onDelete,
  describe,
}) {
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");

  const open = (values) => {
    setError("");
    setForm(values);
    window.scrollTo({ top: 0 });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = onSave(form);
    if (result.success) setForm(null);
    else setError(result.message);
  };

  const handleDelete = (item) => {
    if (!window.confirm(`Hapus "${item.name}"?`)) return;

    const result = onDelete(item.id);
    if (!result.success) window.alert(result.message);
    else if (form?.id === item.id) setForm(null);
  };

  return (
    <div className="space-y-6">
      {/* Judul */}
      <section className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-ink">{title}</h1>
        <button
          type="button"
          onClick={() => open(emptyValues)}
          className="btn btn-primary"
        >
          Tambah
        </button>
      </section>

      {/* Form */}
      {form && (
        <form
          onSubmit={handleSubmit}
          className="card space-y-4"
        >
          {fields
            .filter((field) => !field.show || field.show(form))
            .map((field) => {
              const custom = ["image", "location"].includes(field.type);
              const Wrapper = custom ? "div" : "label";
              const change = (value) => {
                setError("");
                setForm(
                  (current) => current && { ...current, [field.name]: value },
                );
              };

              return (
                <Wrapper
                  key={`${form.id}-${field.name}`}
                  className="block text-sm font-medium text-muted"
                >
                  {field.label}
                  {field.type === "image" ? (
                    <PhotoInput value={form[field.name]} onChange={change} />
                  ) : field.type === "location" ? (
                    <LocationPicker
                      value={form[field.name]}
                      onChange={change}
                    />
                  ) : field.options ? (
                    <select
                      className="field"
                      value={form[field.name] ?? ""}
                      onChange={(event) =>
                        setForm({ ...form, [field.name]: event.target.value })
                      }
                    >
                      <option value="">Pilih…</option>
                      {field.options.map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type || "text"}
                      autoComplete={
                        field.type === "password" ? "new-password" : "off"
                      }
                      className="field"
                      value={form[field.name] ?? ""}
                      onChange={(event) =>
                        setForm({ ...form, [field.name]: event.target.value })
                      }
                    />
                  )}
                </Wrapper>
              );
            })}

          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}

          <div className="flex gap-2">
            <button
              type="submit"
              className="btn btn-primary"
            >
              Simpan
            </button>
            <button
              type="button"
              onClick={() => setForm(null)}
              className="btn btn-neutral"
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
            <div className="min-w-0 break-words">
              <p className="text-sm font-semibold text-ink">{item.name}</p>
              <p className="mt-1 text-xs text-muted">{describe(item)}</p>
            </div>
            <div className="-mr-3 flex shrink-0 text-sm font-semibold">
              <button
                type="button"
                onClick={() => open({ ...item, password: "" })}
                className="min-h-11 rounded-lg px-3 text-brand hover:bg-brand-soft"
              >
                Ubah
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item)}
                className="min-h-11 rounded-lg px-3 text-danger hover:bg-red-50"
              >
                Hapus
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default CrudManager;
