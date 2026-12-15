import { useState } from "react";
import { useParking } from "../context/ParkingContext";

const vehicles = [
  ["carStatus", "carCount", "mobil"],
  ["motorcycleStatus", "motorCount", "motor"],
];

// Form ubah status parkir
function StatusForm({ parking, disabled = false, onSaved, onCancel }) {
  const { updateParkingStatus } = useParking();

  const initial = () => ({
    reason: "",
    carCount: "",
    motorCount: "",
    statusNote: "",
    ...parking,
  });

  const snapshot = JSON.stringify(parking);
  const [source, setSource] = useState(snapshot);
  const [form, setForm] = useState(initial);
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);

  const closed = [
    form.carStatus,
    form.motorcycleStatus,
  ].includes("closed");

  // Sinkronisasi form
  if (source !== snapshot) {
    setSource(snapshot);
    setForm(initial());
  }

  const set = (name, value) => {
    setResult(null);
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    setSaving(true);
    setResult(null);

    try {
      const response = await updateParkingStatus(parking.id, form);

      if (response.success && onSaved) {
        onSaved(response);
        return;
      }

      setResult(response);
    } catch (error) {
      console.error("Gagal memperbarui status:", error);
      setResult({
        success: false,
        message: "Terjadi kesalahan saat menyimpan status.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setResult(null);
    setForm(initial());
    onCancel?.();
  };

  const field = (name, label, props) => (
    <label className="block text-sm font-medium text-muted">
      {label}
      <input
        className="field"
        value={form[name] ?? ""}
        onChange={(event) => set(name, event.target.value)}
        {...props}
      />
    </label>
  );

  return (
    <form onSubmit={handleSubmit}>
      <fieldset
        disabled={disabled || saving}
        className="space-y-4"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {vehicles.map(([status, count, vehicle]) => (
            <div key={status} className="space-y-4">
              <label className="block text-sm font-medium text-muted">
                Status {vehicle}
                <select
                  className="field"
                  value={form[status]}
                  onChange={(event) => set(status, event.target.value)}
                >
                  <optgroup label="Bisa dipakai">
                    <option value="empty">Kosong</option>
                    <option value="available">Tersedia</option>
                    <option value="almost_full">Hampir Penuh</option>
                  </optgroup>

                  <optgroup label="Tidak bisa dipakai">
                    <option value="full">Penuh</option>
                    <option value="closed">Ditutup</option>
                  </optgroup>
                </select>
              </label>

              {field(count, `Perkiraan jumlah ${vehicle} (opsional)`, {
                type: "number",
                min: 0,
                step: 1,
              })}
            </div>
          ))}
        </div>

        {closed && field("reason", "Alasan ditutup", { maxLength: 200 })}

        {field("statusNote", "Catatan (opsional)", { maxLength: 200 })}

        {result && (
          <p
            role="status"
            className={`text-sm ${
              result.success ? "text-brand" : "text-danger"
            }`}
          >
            {result.message}
          </p>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="submit"
            disabled={saving || disabled}
            className="btn btn-primary"
          >
            {saving ? "Menyimpan..." : "Simpan Status"}
          </button>

          {onCancel && (
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className="btn btn-neutral"
            >
              Batal
            </button>
          )}
        </div>
      </fieldset>
    </form>
  );
}

export default StatusForm;
