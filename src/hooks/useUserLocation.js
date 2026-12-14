import { useEffect, useState } from "react";

const supported = () => window.isSecureContext && "geolocation" in navigator;

// Lokasi pengguna
function useUserLocation() {
  const [location, setLocation] = useState(() => ({
    message: supported()
      ? "Mengambil lokasi…"
      : "Lokasi butuh HTTPS atau localhost",
  }));

  useEffect(() => {
    if (!supported()) return;

    const watchId = navigator.geolocation.watchPosition(
      ({ coords }) =>
        setLocation({
          position: { lat: coords.latitude, lng: coords.longitude },
          accuracy: coords.accuracy,
        }),
      (error) =>
        setLocation((current) => {
          if (error.code === error.PERMISSION_DENIED) {
            return { message: "Izinkan akses lokasi, lalu muat ulang" };
          }
          return current.position
            ? current
            : { message: "Lokasi belum tersedia" };
        }),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 },
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  return location;
}

export default useUserLocation;
