export const STATUS_LABELS = {
  empty: "Kosong",
  available: "Tersedia",
  almost_full: "Hampir Penuh",
  full: "Penuh",
  closed: "Ditutup",
};

export const USABLE = ["empty", "available", "almost_full"];
export const statusLabel = (status) => STATUS_LABELS[status] ?? "Tidak diketahui";
