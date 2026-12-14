// Hitung jarak
export function distanceMeters(a, b) {
  const rad = (deg) => (deg * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) *
      Math.cos(rad(b.lat)) *
      Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

// Link Google Maps
export const mapsUrl = ({ lat, lng }) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

// Pratinjau satelit
export const embedUrl = ({ lat, lng }) =>
  `https://maps.google.com/maps?q=${lat},${lng}&t=k&z=18&output=embed`;
