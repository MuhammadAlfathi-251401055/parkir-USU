import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useParking } from "../context/ParkingContext";

const vehicles = [
  ["carStatus", "carCount", "mobil"],
  ["motorcycleStatus", "motorCount", "motor"],
];

// Form ubah status parkir
function StatusForm({ parking, disabled = false }) {
  const { user } = useAuth();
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
  const closed = [form.carStatus, form.motorcycleStatus].includes("closed");

  // Sinkronisasi form
  if (source !== snapshot) {
    setSource(snapshot);
    setForm(initial());
  }

  const set = (name, value) => {
    setResult(null);
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setResult(updateParkingStatus(parking.id, form, user));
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
      <fieldset disabled={disabled} className="space-y-4">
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
            className={`text-sm ${result.success ? "text-brand" : "text-danger"}`}
          >
            {result.message}
          </p>
        )}

        <button
          type="submit"
          className="btn btn-primary"
        >
          Simpan Status
        </button>
      </fieldset>
    </form>
  );
}

export default StatusForm;
