import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const campus = [3.5615, 98.6575];

// Peta lokasi
function LocationPicker({ value, onChange }) {
  const container = useRef(null);
  const map = useRef(null);
  const marker = useRef(null);
  const handleChange = useRef(onChange);
  const [error, setError] = useState("");
  const [tilesFailed, setTilesFailed] = useState(false);

  useEffect(() => {
    handleChange.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const instance = L.map(container.current).setView(campus, 16);
    const street = L.tileLayer(
      "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      { maxZoom: 19, attribution: "&copy; OpenStreetMap" },
    ).addTo(instance);
    const satellite = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      { maxZoom: 19, attribution: "Tiles &copy; Esri" },
    );

    // Peta gagal dimuat
    let failures = 0;
    [street, satellite].forEach((layer) =>
      layer.on("tileerror", () => {
        if (++failures >= 3) setTilesFailed(true);
      }),
    );
    street.on("tileload", () => {
      failures = 0;
      setTilesFailed(false);
    });

    L.control.layers({ Peta: street, Satelit: satellite }).addTo(instance);
    instance.on("click", ({ latlng }) =>
      handleChange.current({ lat: latlng.lat, lng: latlng.lng }),
    );
    map.current = instance;

    return () => {
      instance.remove();
      map.current = null;
      marker.current = null;
    };
  }, []);

  // Penanda lokasi
  useEffect(() => {
    if (!value) {
      marker.current?.remove();
      marker.current = null;
      return;
    }

    if (marker.current) {
      marker.current.setLatLng(value);
    } else {
      marker.current = L.circleMarker(value, {
        radius: 10,
        color: "#ffffff",
        weight: 3,
        fillColor: "#921515",
        fillOpacity: 1,
      }).addTo(map.current);
      map.current.setView(value, 18, { animate: false });
    }
  }, [value]);

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError("Lokasi tidak didukung browser ini.");
      return;
    }

    setError("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const point = { lat: coords.latitude, lng: coords.longitude };
        handleChange.current(point);
        map.current?.setView(point, 18, { animate: false });
      },
      () => setError("Lokasi tidak bisa diambil."),
      { enableHighAccuracy: true, timeout: 15000 },
    );
  };

  return (
    <div className="mt-1 space-y-2">
      <div
        ref={container}
        className="relative z-0 h-72 w-full rounded-lg border border-edge sm:h-96"
      />
      <p className="text-xs font-normal text-muted">
        {value
          ? "Titik sudah ditandai. Klik tempat lain untuk memindahkan, lalu tekan Simpan agar tersimpan."
          : "Klik peta di pintu masuk parkir."}
      </p>
      {tilesFailed && (
        <p role="alert" className="text-sm font-normal text-danger">
          Gambar peta tidak bisa dimuat. Periksa koneksi internet lalu muat
          ulang halaman.
        </p>
      )}
      <button
        type="button"
        onClick={useMyLocation}
        className="btn btn-outline"
      >
        Pakai lokasi saya
      </button>
      {error && <p className="text-sm font-normal text-danger">{error}</p>}
    </div>
  );
}

export default LocationPicker;
