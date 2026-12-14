import { useEffect, useState } from "react";
import { distanceMeters } from "../utils/geo";

const supported = () => window.isSecureContext && "geolocation" in navigator;
const FETCHING = { message: "Mengambil lokasi…" };
const DENIED = "Izin lokasi ditolak, jarak tidak tersedia";

// Lokasi pengguna lewat izin bawaan browser
function useUserLocation(enabled) {
  const active = enabled && supported();
  const [location, setLocation] = useState(FETCHING);

  useEffect(() => {
    if (!active) return;

    const watchId = navigator.geolocation.watchPosition(
      ({ coords }) => {
        const position = { lat: coords.latitude, lng: coords.longitude };
        setLocation((current) =>
          current.position &&
          distanceMeters(current.position, position) < 10 &&
          Math.abs(current.accuracy - coords.accuracy) < 10
            ? current
            : { position, accuracy: coords.accuracy },
        );
      },
      (error) =>
        setLocation((current) => {
          if (error.code === error.PERMISSION_DENIED) return { message: DENIED };
          return current.position ? current : { message: "Lokasi belum tersedia" };
        }),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 },
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
      setLocation(FETCHING);
    };
  }, [active]);

  if (!supported()) return { message: "Lokasi butuh HTTPS atau localhost" };
  return location;
}

export default useUserLocation;
