import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import ConfirmDialog from "../../components/ConfirmDialog";
import InfoTip from "../../components/InfoTip";
import PageHeader from "../../components/PageHeader";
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
      "Tidak dikirim ke server aplikasi. Izinnya diminta oleh browser dan bisa Anda ubah di pengaturan situs. Cara perangkat Anda menentukan posisi dapat memakai layanan pihak ketiga sesuai pengaturan perangkat.",
  },
  {
    name: "Data parkir",
    required: true,
    data: "Lokasi parkir, status dan perkiraan jumlah kendaraan, catatan, foto lokasi, waktu pembaruan, dan status sesi wisuda.",
    purpose: "Menampilkan informasi parkir.",
    where: "Di database server. Aplikasi tidak menyimpannya di penyimpanan lokal browser Anda.",
    shared:
      "Ditampilkan ke semua pengunjung. Nama petugas dan riwayat perubahan tidak ditampilkan, tetapi dapat ikut dikirim server ke browser. Saat data dimuat, server database dan penyedia hosting dapat menerima alamat IP dan informasi browser Anda.",
  },
  {
    name: "Pratinjau Google Maps",
    required: false,
    data:
      "Permintaan browser ke Google saat pratinjau dimuat, berisi koordinat lokasi parkir yang Anda buka.",
    purpose: CONSENT_ITEMS.maps.purpose,
    where: CONSENT_ITEMS.maps.stored,
    shared: CONSENT_ITEMS.maps.shared,
    note: "Tombol Arahkan via Google Maps membuka Google Maps di tab baru hanya saat Anda menekannya. Setelah itu berlaku kebijakan Google.",
  },
];

const FIELDS = [
  ["Data", "data"],
  ["Tujuan", "purpose"],
  ["Disimpan", "where"],
  ["Dibagikan", "shared"],
  ["Catatan", "note"],
];

const STATUS_TEXT = {
  unset: "Belum dipilih",
  granted: "Disetujui",
  denied: "Ditolak",
  withdrawn: "Ditarik",
};

const LOCATION_STATUS = {
  prompt: "Belum dipilih",
  granted: "Diizinkan",
  denied: "Diblokir di browser",
  unsupported: "Tidak didukung browser ini",
};

const choiceOf = (status) =>
  status === "granted" ? "granted" : status === "unset" ? null : "denied";

// Halaman privasi pengunjung
function Privacy() {
  const consent = useConsent();
  const { status, permission, requesting, request } = useOutletContext();
  const locationState = status === "unsupported" ? "unsupported" : permission;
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
        <PageHeader title="Privasi & Persetujuan" />
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Halaman ini menjelaskan data yang dipakai dan pilihan untuk fitur
          opsional. Aplikasi ini tidak memasang analitik atau iklan.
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
            saja. Izin lokasi mengikuti pengaturan browser Anda.
          </p>
        </div>

        <div
          role="group"
          aria-labelledby="label-location"
          className="space-y-2 border-t border-line pt-4"
        >
          <h3 id="label-location" className="font-semibold text-ink">
            Izin lokasi (GPS)
          </h3>
          <p className="text-sm text-muted">
            Menampilkan jarak garis lurus dari posisi Anda ke tiap lokasi
            parkir. Izin tidak diminta otomatis, hanya setelah Anda menekan
            tombol Aktifkan lokasi atau Izinkan lokasi.
          </p>
          <p className="text-sm text-muted">
            Jika menolak: jarak tidak ditampilkan. Informasi parkir lainnya
            tetap tersedia.
          </p>
          <p className="text-sm font-medium text-ink" role="status">
            Status: {LOCATION_STATUS[locationState]}
          </p>
          {locationState === "prompt" && (
            <button
              type="button"
              onClick={request}
              disabled={requesting}
              className="btn btn-outline"
            >
              {requesting ? "Menunggu izin…" : "Izinkan lokasi"}
            </button>
          )}
          {(locationState === "granted" || locationState === "denied") && (
            <p className="text-sm text-muted">
              Browser tidak mengizinkan situs mengubah izin ini. Untuk
              mengubahnya, buka pengaturan situs di browser Anda.
            </p>
          )}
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
        <div className="flex items-center justify-between gap-2">
          <h2 id="data-list" className="text-lg font-bold text-ink">
            Data yang dipakai
          </h2>
          <InfoTip label="Info data yang dipakai">
            Data wajib diperlukan agar aplikasi berjalan. Data opsional hanya
            dipakai bila Anda setuju.
          </InfoTip>
        </div>
        <ul className="space-y-3">
          {DATA.map((item) => (
            <li key={item.name} className="card space-y-1 text-sm wrap-break-word">
              <h3 className="font-bold text-ink">
                {item.name}{" "}
                <span className="font-semibold text-brand">
                  ({item.required ? "wajib" : "opsional"})
                </span>
              </h3>
              {FIELDS.map(
                ([label, key]) =>
                  item[key] && (
                    <p key={key}>
                      <span className="font-semibold text-ink">{label}:</span>{" "}
                      <span className="text-muted">{item[key]}</span>
                    </p>
                  ),
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* Penghapusan */}
      <section className="card space-y-3" aria-labelledby="erase">
        <h2 id="erase" className="text-lg font-bold text-ink">
          Hapus catatan pilihan
        </h2>
        <p className="text-sm text-muted">
          Pilihan persetujuan Anda (pilihan, serta waktu memilih dan mengubah)
          tersimpan di penyimpanan lokal browser ini dan tidak dibagikan.
          Catatan itu bertahan sampai Anda menghapusnya di sini atau
          membersihkan data browser. Menghapusnya tidak mengubah data parkir di
          server maupun izin lokasi browser.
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
          <li>Pilihan persetujuan hanya berlaku di browser ini dan tidak ikut ke perangkat lain.</li>
          <li>Siapa pun yang memakai browser dan profil yang sama dapat melihat atau mengubah pilihan Anda. Di perangkat bersama, pakai jendela privat.</li>
          <li>Status parkir berasal dari masukan petugas, jadi periksa waktu pembaruannya.</li>
        </ul>
      </section>

      <p className="text-xs text-muted">Versi pemberitahuan: {PRIVACY_VERSION}</p>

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
