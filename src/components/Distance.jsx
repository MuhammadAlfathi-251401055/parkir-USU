import { useOutletContext } from "react-router-dom";
import InfoTip from "./InfoTip";
import { distanceMeters, formatDistance } from "../utils/geo";

const MESSAGES = {
  off: "Jarak belum aktif",
  locating: "Mengambil lokasi…",
  unavailable: "Lokasi belum tersedia",
  denied: "Jarak tidak tersedia, izin lokasi diblokir",
  unsupported: "Jarak tidak tersedia di browser ini",
};

// Teks jarak
function Distance({ parking }) {
  const { status, position } = useOutletContext();
  const meters = position ? distanceMeters(position, parking) : null;

  let text = MESSAGES[status];
  if (position) {
    text =
      meters === null
        ? "Koordinat lokasi belum tersedia"
        : `± ${formatDistance(meters)} garis lurus`;
  }

  return (
    <div className="flex min-h-5 items-center justify-between gap-2">
      <span className="min-w-0">{text}</span>
      {meters !== null && (
        <InfoTip label="Info jarak">
          Jarak dihitung dari lokasi Anda saat ini ke lokasi parkir, berupa
          garis lurus. Jarak lewat jalan bisa lebih jauh.
        </InfoTip>
      )}
    </div>
  );
}

export default Distance;
