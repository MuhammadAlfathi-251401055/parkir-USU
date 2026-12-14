import { useOutletContext } from "react-router-dom";
import { distanceMeters, formatDistance } from "../utils/geo";

// Teks jarak
function Distance({ parking }) {
  const { position, accuracy, message } = useOutletContext();

  if (!position) return message;

  const meters = distanceMeters(position, parking);
  if (meters === null) return "Koordinat lokasi belum tersedia";

  return `± ${formatDistance(meters)} garis lurus (akurasi ${Math.round(accuracy)} m)`;
}

export default Distance;
