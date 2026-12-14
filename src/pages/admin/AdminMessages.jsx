import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useParking } from "../../context/ParkingContext";

// Pesan dan laporan
function AdminMessages() {
  const {
    reports,
    toggleReport,
    deleteReport,
    notices,
    sendNotice,
    deleteNotice,
  } = useParking();
  const { user, users } = useAuth();
  const [message, setMessage] = useState("");
  const [officerId, setOfficerId] = useState("all");
  const [result, setResult] = useState(null);
  const officers = users.filter((item) => item.role === "officer");
  const recipient = (id) =>
    id === "all"
      ? "Semua petugas"
      : (officers.find((item) => String(item.id) === id)?.name ??
        "Akun dihapus");

  const handleSend = (event) => {
    event.preventDefault();
    const sent = sendNotice(message, officerId, user);
    setResult(sent);
    if (sent.success) setMessage("");
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-ink">Pesan</h1>

      {/* Kirim pesan */}
      <form
        onSubmit={handleSend}
        className="card space-y-3"
      >
        <label className="block text-sm font-medium text-muted">
          Penerima
          <select
            value={officerId}
            onChange={(event) => setOfficerId(event.target.value)}
            className="field"
          >
            <option value="all">Semua petugas</option>
            {officers.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium text-muted">
          Pesan
          <textarea
            value={message}
            onChange={(event) => {
              setMessage(event.target.value);
              setResult(null);
            }}
            maxLength={500}
            rows={3}
            className="field"
          />
        </label>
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
          Kirim
        </button>
      </form>

      {/* Pesan terkirim */}
      {notices.length > 0 && (
        <ul className="divide-y divide-line rounded-lg border border-line bg-white">
          {notices.map((notice) => (
            <li key={notice.id} className="space-y-2 p-4">
              <p className="text-xs text-muted">
                Ke: {recipient(notice.officerId)} · {notice.createdAt}
              </p>
              <p className="text-sm break-words text-ink">
                {notice.message}
              </p>
              <button
                type="button"
                onClick={() =>
                  window.confirm("Hapus pesan ini?") && deleteNotice(notice.id)
                }
                className="-ml-3 min-h-11 rounded-lg px-3 text-sm font-semibold text-danger hover:bg-red-50"
              >
                Hapus
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Laporan petugas */}
      <h2 className="text-lg font-bold text-ink">Laporan Petugas</h2>

      <ul className="divide-y divide-line rounded-lg border border-line bg-white">
        {reports.length === 0 && (
          <li className="p-4 text-sm text-muted">Belum ada laporan.</li>
        )}
        {reports.map((report) => (
          <li key={report.id} className="space-y-2 p-4">
            <p className="text-xs text-muted">
              {report.officer} · {report.parkingName} · {report.createdAt}
              {report.done && " · Selesai"}
            </p>
            <p className="break-words text-sm text-ink">
              {report.message}
            </p>
            <div className="-ml-3 flex text-sm font-semibold">
              <button
                type="button"
                onClick={() => toggleReport(report.id)}
                className="min-h-11 rounded-lg px-3 text-brand hover:bg-brand-soft"
              >
                {report.done ? "Buka lagi" : "Tandai selesai"}
              </button>
              <button
                type="button"
                onClick={() =>
                  window.confirm("Hapus laporan ini?") &&
                  deleteReport(report.id)
                }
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

export default AdminMessages;
