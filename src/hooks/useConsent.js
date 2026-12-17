import { remove, update, useStored } from "../utils/store";

const KEY = "parking_consent";
export const PRIVACY_VERSION = "2026-12-17";
const STATUSES = ["granted", "denied", "withdrawn"];

// Pemrosesan opsional
export const CONSENT_ITEMS = {
  maps: {
    label: "Pratinjau Google Maps",
    title: "Tampilkan pratinjau Google Maps?",
    purpose: "Menampilkan peta satelit lokasi parkir di halaman Detail Lokasi.",
    when: "Pratinjau hanya dimuat setelah Anda menyetujuinya.",
    stored: "Aplikasi tidak menyimpan apa pun dari pratinjau ini.",
    shared:
      "Memuat pratinjau berarti browser Anda meminta data dari Google, sehingga Google dapat menerima alamat IP dan informasi browser sesuai kebijakan Google.",
    denied:
      "Pratinjau tidak dimuat. Tombol Arahkan via Google Maps tetap ada dan hanya membuka Google Maps saat Anda menekannya.",
  },
};

const empty = () => ({ version: PRIVACY_VERSION, items: {} });

const parseConsent = (raw) => {
  if (raw === null) return empty();
  const data = JSON.parse(raw);
  if (typeof data?.items !== "object" || data.items === null) {
    throw new Error("tidak valid");
  }
  const items = {};
  for (const id of Object.keys(CONSENT_ITEMS)) {
    const item = data.items[id];
    if (STATUSES.includes(item?.status) && typeof item.changedAt === "string") {
      items[id] = {
        status: item.status,
        changedAt: item.changedAt,
        ...(typeof item.grantedAt === "string" && { grantedAt: item.grantedAt }),
      };
    }
  }
  return { version: String(data.version ?? ""), items };
};

export const statusOf = (consent, id) =>
  consent.version === PRIVACY_VERSION
    ? (consent.items[id]?.status ?? "unset")
    : "unset";

export const useConsent = () => useStored(KEY, parseConsent);
export const useConsentStatus = (id) => statusOf(useConsent(), id);

// Simpan pilihan persetujuan
export function saveConsent(choices) {
  const now = new Date().toISOString();
  return update(KEY, parseConsent, (current) => {
    const items =
      current.version === PRIVACY_VERSION ? { ...current.items } : {};
    for (const [id, want] of Object.entries(choices)) {
      const old = items[id];
      const status =
        want === "denied" && old?.status === "granted" ? "withdrawn" : want;
      if (status === old?.status) continue;
      items[id] = {
        status,
        changedAt: now,
        ...(status === "granted"
          ? { grantedAt: now }
          : old?.grantedAt && { grantedAt: old.grantedAt }),
      };
    }
    return { version: PRIVACY_VERSION, items };
  });
}

// Hapus pilihan persetujuan
export const clearConsent = () => remove(KEY) && remove(`${KEY}__rusak`);
