import { useState } from "react";
import { PHOTO_MAX_BYTES } from "../config";
import { resizeImage } from "../utils/image";

// Input foto
function PhotoInput({ value, onChange }) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFile = async (event) => {
    const input = event.target;
    const file = input.files[0];

    if (!file) return;

    setError("");

    if (file.size > PHOTO_MAX_BYTES) {
      setError("Foto terlalu besar (maksimal 15 MB).");
      input.value = "";
      return;
    }

    setLoading(true);

    try {
      const resizedPhoto = await resizeImage(file);
      const result = await onChange(resizedPhoto);

      if (result?.success === false) {
        setError(result.message);
      }
    } catch (err) {
      console.error("Gagal memproses foto:", err);
      setError("Foto gagal disimpan. Silakan coba kembali.");
    } finally {
      setLoading(false);
      input.value = "";
    }
  };

  const handleRemove = async () => {
    if (!window.confirm("Hapus foto ini?")) return;

    setError("");
    setLoading(true);

    try {
      const result = await onChange("");

      if (result?.success === false) {
        setError(result.message);
      }
    } catch (err) {
      console.error("Gagal menghapus foto:", err);
      setError("Foto gagal dihapus. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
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
        <label
          className={`btn btn-outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand ${
            loading ? "pointer-events-none opacity-50" : ""
          }`}
        >
          {loading ? "Menyimpan..." : value ? "Ganti foto" : "Pilih foto"}

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFile}
            disabled={loading}
            className="sr-only"
          />
        </label>

        {value ? (
          <button
            type="button"
            onClick={handleRemove}
            disabled={loading}
            className="min-h-11 rounded-lg px-3 text-sm font-semibold text-danger hover:bg-red-50 disabled:opacity-50"
          >
            Hapus foto
          </button>
        ) : (
          <span className="text-sm font-normal text-muted">
            Belum ada foto
          </span>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm font-normal text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export default PhotoInput;