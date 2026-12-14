import { useOutletContext } from "react-router-dom";
import { distanceMeters } from "../utils/geo";

// Teks jarak
function Distance({ parking }) {
  const { position, accuracy, message } = useOutletContext();

  if (!position) return message;

  const meters = distanceMeters(position, parking);
  const text =
    meters < 1000
      ? `${Math.round(meters)} m`
      : `${(meters / 1000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} km`;

  return `± ${text} dari lokasimu (akurasi ${Math.round(accuracy)} m)`;
}

export default Distance;
