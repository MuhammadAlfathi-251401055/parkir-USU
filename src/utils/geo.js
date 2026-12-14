// Koordinat harus angka dalam rentang yang sah
export const isValidPoint = (point) =>
  Number.isFinite(point?.lat) &&
  Number.isFinite(point?.lng) &&
  Math.abs(point.lat) <= 90 &&
  Math.abs(point.lng) <= 180;

// Jarak Haversine
export function distanceMeters(a, b) {
  if (!isValidPoint(a) || !isValidPoint(b)) return null;
  const rad = (deg) => (deg * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) *
      Math.cos(rad(b.lat)) *
      Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export const formatDistance = (meters) =>
  meters < 1000
    ? `${Math.round(meters)} m`
    : `${(meters / 1000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} km`;

// Link Google Maps
export const mapsUrl = ({ lat, lng }) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

// Pratinjau satelit
export const embedUrl = ({ lat, lng }) =>
  `https://maps.google.com/maps?q=${lat},${lng}&t=k&z=18&output=embed`;
