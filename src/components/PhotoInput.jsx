import { useState } from "react";
import { PHOTO_MAX_BYTES } from "../config";
import { resizeImage } from "../utils/image";

// Input foto
function PhotoInput({ value, onChange }) {
  const [error, setError] = useState("");

  const handleFile = async (event) => {
    const input = event.target;
    const file = input.files[0];
    if (!file) return;

    setError("");
    if (file.size > PHOTO_MAX_BYTES) {
      setError("Foto terlalu besar (maksimal 15 MB).");
    } else {
      try {
        const result = onChange(await resizeImage(file));
        if (result?.success === false) setError(result.message);
      } catch {
        setError("Foto tidak bisa dibaca.");
      }
    }
    input.value = "";
  };

  return (
    <div className="mt-2 space-y-3">
      {value && (
        <img
          src={value}
          alt="Pratinjau"
          className="max-h-48 w-full rounded-lg object-cover sm:w-80"
        />
      )}
      <div className="flex flex-wrap items-center gap-3">
        <label className="btn btn-outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand">
          {value ? "Ganti foto" : "Pilih foto"}
          <input
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="sr-only"
          />
        </label>
        {value ? (
          <button
            type="button"
            onClick={() => window.confirm("Hapus foto ini?") && onChange("")}
            className="min-h-11 rounded-lg px-3 text-sm font-semibold text-danger hover:bg-red-50"
          >
            Hapus foto
          </button>
        ) : (
          <span className="text-sm font-normal text-muted">
            Belum ada foto
          </span>
        )}
      </div>
      {error && <p className="text-sm font-normal text-danger">{error}</p>}
    </div>
  );
}

export default PhotoInput;
