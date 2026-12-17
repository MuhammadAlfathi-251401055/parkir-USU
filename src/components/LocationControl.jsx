import { useOutletContext } from "react-router-dom";

const TEXT = {
  off: "Aktifkan lokasi untuk melihat jarak ke tiap lokasi parkir.",
  denied:
    "Izin lokasi diblokir di browser. Izinkan lewat pengaturan situs di browser, lalu muat ulang halaman.",
};

// Kontrol izin lokasi
function LocationControl({ inline = false }) {
  const { status, request } = useOutletContext();

  if (!TEXT[status]) return null;

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 ${
        inline ? "mt-3" : "rounded-lg border border-line bg-white px-4 py-3"
      }`}
    >
      <p role="status" className="min-w-0 flex-1 basis-56 text-sm text-muted">
        {TEXT[status]}
      </p>
      {status === "off" && (
        <button
          type="button"
          onClick={request}
          className="btn btn-outline w-full sm:w-auto"
        >
          Aktifkan lokasi
        </button>
      )}
    </div>
  );
}

export default LocationControl;
