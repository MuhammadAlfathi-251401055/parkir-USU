import { useState } from "react";
import ConfirmDialog from "../../components/ConfirmDialog";
import {
  CONSENT_ITEMS,
  PRIVACY_VERSION,
  clearConsent,
  saveConsent,
  statusOf,
  useConsent,
} from "../../hooks/useConsent";
import { formatDateTime } from "../../utils/time";

// Data yang dipakai untuk pengunjung
const DATA = [
  {
    name: "Lokasi (GPS)",
    required: false,
    data: "Koordinat perangkat Anda.",
    purpose: "Menghitung jarak garis lurus dari posisi Anda ke tiap lokasi parkir.",
    where: "Tidak disimpan. Hanya ada di memori selama halaman terbuka.",
    shared:
      "Tidak dikirim ke server aplikasi (aplikasi ini tidak punya server). Izinnya diminta oleh browser dan bisa Anda ubah di pengaturan situs. Cara perangkat Anda menentukan posisi dapat memakai layanan pihak ketiga sesuai pengaturan perangkat.",
  },
  {
    name: "Data parkir",
    required: true,
    data: "Lokasi parkir, status dan jumlah kendaraan, foto lokasi, serta waktu pembaruan terakhir.",
    purpose: "Menampilkan informasi parkir.",
    where: "localStorage browser ini.",
    shared: "Tidak dibagikan.",
  },
  {
    name: "Pratinjau Google Maps",
    required: false,
    data: "Permintaan browser ke Google saat pratinjau dimuat.",
    purpose: CONSENT_ITEMS.maps.purpose,
    where: CONSENT_ITEMS.maps.stored,
    shared: CONSENT_ITEMS.maps.shared,
  },
  {
    name: "Pilihan persetujuan",
    required: true,
    data: "Versi pemberitahuan, pilihan Anda, serta waktu memilih dan mengubah.",
    purpose: "Mengingat pilihan Anda.",
    where: "localStorage browser ini sampai Anda menghapusnya di halaman ini.",
    shared: "Tidak dibagikan.",
  },
];

const FIELDS = [
  ["Data", "data"],
  ["Tujuan", "purpose"],
  ["Disimpan", "where"],
  ["Dibagikan", "shared"],
];

const STATUS_TEXT = {
  unset: "Belum dipilih",
  granted: "Disetujui",
  denied: "Ditolak",
  withdrawn: "Ditarik",
};

const choiceOf = (status) =>
  status === "granted" ? "granted" : status === "unset" ? null : "denied";

// Halaman privasi pengunjung
function Privacy() {
  const consent = useConsent();
  const [draft, setDraft] = useState({});
  const [asking, setAsking] = useState(false);
  const [notice, setNotice] = useState("");

  const changed = Object.keys(draft).length > 0;

  const pick = (id, value) =>
    setDraft((current) => {
      const next = { ...current, [id]: value };
      if (choiceOf(statusOf(consent, id)) === value) delete next[id];
      return next;
    });

  const save = () => {
    setNotice(
      saveConsent(draft)
        ? "Pilihan disimpan di browser ini."
        : "Pilihan gagal disimpan.",
    );
    setDraft({});
  };

  const confirm = () => {
    setNotice(clearConsent() ? "Catatan pilihan dihapus." : "Penghapusan gagal.");
    setDraft({});
    setAsking(false);
  };

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-bold text-brand">Privasi &amp; Persetujuan</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Aplikasi ini tidak punya server. Semua data tersimpan di browser
          perangkat Anda sendiri, dan tidak ada analitik atau pelacakan. Halaman
          ini menjelaskan data apa yang dipakai dan memberi Anda pilihan untuk
          fitur opsional. Versi pemberitahuan:{" "}
          {PRIVACY_VERSION}.
        </p>
      </section>

      {/* Pengaturan persetujuan */}
      <section className="card space-y-5" aria-labelledby="consent-settings">
        <div>
          <h2 id="consent-settings" className="text-lg font-bold text-ink">
            Pengaturan persetujuan
          </h2>
          <p className="mt-1 text-sm text-muted">
            Tidak ada yang dicentang otomatis dan Anda bisa mengubahnya kapan
            saja. Izin lokasi diatur lewat browser, bukan di sini.
          </p>
        </div>

        {Object.entries(CONSENT_ITEMS).map(([id, item]) => {
          const record = consent.version === PRIVACY_VERSION ? consent.items[id] : null;
          const status = statusOf(consent, id);
          const current = draft[id] ?? choiceOf(status);
          return (
            <div
              key={id}
              role="group"
              aria-labelledby={`label-${id}`}
              className="space-y-2 border-t border-line pt-4"
            >
              <h3 id={`label-${id}`} className="font-semibold text-ink">
                {item.label}
              </h3>
              <p className="text-sm text-muted">{item.purpose}</p>
              <p className="text-sm text-muted">{item.when}</p>
              <p className="text-sm text-muted">Jika menolak: {item.denied}</p>
              <p className="text-sm font-medium text-ink" role="status">
                Status: {STATUS_TEXT[status]}
                {record && ` (${formatDateTime(record.changedAt)})`}
              </p>
              <div className="flex gap-2">
                {[
                  ["granted", "Setuju"],
                  ["denied", status === "granted" ? "Tolak / Tarik" : "Tolak"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={current === value}
                    onClick={() => pick(id, value)}
                    className={`btn ${current === value ? "btn-primary" : "btn-outline"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          );
        })}

        <div className="border-t border-line pt-4">
          <button
            type="button"
            disabled={!changed}
            onClick={save}
            className="btn btn-primary"
          >
            Simpan Pilihan
          </button>
          {notice && (
            <p role="status" className="mt-3 text-sm font-medium text-ink">
              {notice}
            </p>
          )}
        </div>
      </section>

      {/* Daftar data */}
      <section className="space-y-3" aria-labelledby="data-list">
        <h2 id="data-list" className="text-lg font-bold text-ink">
          Data yang dipakai
        </h2>
        <p className="text-sm text-muted">
          Data wajib diperlukan agar aplikasi berjalan atau karena Anda sendiri
          memakai fiturnya. Data opsional hanya dipakai bila Anda setuju.
        </p>
        <ul className="space-y-3">
          {DATA.map((item) => (
            <li key={item.name} className="card space-y-1 text-sm wrap-break-words">
              <h3 className="font-bold text-ink">
                {item.name}{" "}
                <span className="font-semibold text-brand">
                  ({item.required ? "wajib" : "opsional"})
                </span>
              </h3>
              {FIELDS.map(([label, key]) => (
                <p key={key}>
                  <span className="font-semibold text-ink">{label}:</span>{" "}
                  <span className="text-muted">{item[key]}</span>
                </p>
              ))}
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted">
          Tombol Arahkan via Google Maps membuka Google Maps di tab baru hanya
          saat Anda menekannya. Setelah itu berlaku kebijakan Google.
        </p>
      </section>

      {/* Penghapusan */}
      <section className="card space-y-3" aria-labelledby="erase">
        <h2 id="erase" className="text-lg font-bold text-ink">
          Hapus data di browser ini
        </h2>
        <p className="text-sm text-muted">
          Penghapusan hanya menjangkau browser ini. Data operasional parkir
          bukan data pribadi Anda dan tidak bisa dihapus dari sini.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button type="button" onClick={() => setAsking(true)} className="btn btn-neutral">
            Hapus catatan pilihan
          </button>
        </div>
      </section>

      {/* Keterbatasan */}
      <section className="card space-y-2" aria-labelledby="limits">
        <h2 id="limits" className="text-lg font-bold text-ink">
          Keterbatasan yang perlu Anda tahu
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-sm text-muted">
          <li>Data tersimpan di browser ini dan tidak otomatis tersinkron antarperangkat.</li>
          <li>Siapa pun yang memakai browser dan profil yang sama dapat membaca data di dalamnya, misalnya lewat alat pengembang. Di perangkat bersama, pakai jendela privat.</li>
        </ul>
      </section>

      {asking && (
        <ConfirmDialog
          title="Hapus catatan pilihan?"
          confirmText="Ya, hapus"
          onConfirm={confirm}
          onCancel={() => setAsking(false)}
        >
          <p>
            Semua pilihan kembali ke Belum dipilih. Fitur opsional berhenti
            dan Anda akan ditanya lagi saat membuka fitur terkait.
          </p>
        </ConfirmDialog>
      )}
    </div>
  );
}

export default Privacy;
