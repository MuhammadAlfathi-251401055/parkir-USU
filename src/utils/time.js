import { FRESHNESS_MINUTES } from "../config";

const zone = { timeZone: "Asia/Jakarta" };
const MONTHS = [
  "januari", "februari", "maret", "april", "mei", "juni",
  "juli", "agustus", "september", "oktober", "november", "desember",
];
const LEGACY = /^(\d{1,2}) (\p{L}+) (\d{4}),? pukul (\d{1,2})[.:](\d{2})/u;

// Teks waktu ke milidetik
export function toTime(value) {
  if (typeof value !== "string") return NaN;
  if (/^\d{4}-\d{2}-\d{2}T/.test(value)) return Date.parse(value);

  const match = LEGACY.exec(value.trim());
  const month = match ? MONTHS.indexOf(match[2].toLowerCase()) : -1;
  if (month < 0) return NaN;

  const [day, year, hour, minute] = [1, 3, 4, 5].map((i) => Number(match[i]));
  return Date.UTC(year, month, day, hour - 7, minute);
}

// Format tanggal WIB
export function formatDateTime(value) {
  const at = toTime(value);
  if (Number.isNaN(at)) return value || "";

  const date = new Date(at);
  const day = date.toLocaleDateString("id-ID", { ...zone, dateStyle: "long" });
  const time = date.toLocaleTimeString("id-ID", {
    ...zone,
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${day}, pukul ${time} WIB`;
}

// Usia data: fresh, aging, old, atau unknown
export function freshness(value, now) {
  const at = toTime(value);
  if (Number.isNaN(at)) return "unknown";

  const minutes = (now - at) / 60000;
  if (minutes <= FRESHNESS_MINUTES.fresh) return "fresh";
  return minutes <= FRESHNESS_MINUTES.stale ? "aging" : "old";
}

// "Baru diperbarui", "1 menit lalu", "3 jam lalu", dst.
export function ageText(value, now) {
  const at = toTime(value);
  if (Number.isNaN(at)) return "Usia data tidak diketahui";

  const minutes = Math.floor((now - at) / 60000);
  if (minutes < 1) return "Baru diperbarui";
  if (minutes < 60) return `${minutes} menit lalu`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  return `${Math.floor(hours / 24)} hari lalu`;
}
