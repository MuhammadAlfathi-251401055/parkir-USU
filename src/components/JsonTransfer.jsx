import { useState } from "react";
import { IMPORT_MAX_BYTES } from "../config";
import { exportText } from "../utils/chat";

// Ekspor dan impor JSON manual
function JsonTransfer({ type, threads, exportLabel = "Ekspor JSON", onImport }) {
  const [result, setResult] = useState(null);

  const handleExport = () => {
    try {
      const url = URL.createObjectURL(
        new Blob([exportText(type, threads)], { type: "application/json" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = `parkir-usu-${type}-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setResult({
        success: true,
        message: "File diunduh. Kirimkan sendiri ke penerima.",
      });
    } catch {
      setResult({ success: false, message: "Ekspor gagal." });
    }
  };

  const handleImport = async (event) => {
    const input = event.target;
    const file = input.files[0];
    if (!file) return;

    try {
      setResult(
        file.size > IMPORT_MAX_BYTES
          ? { success: false, message: "File terlalu besar (maksimal 2 MB)." }
          : onImport(await file.text()),
      );
    } catch {
      setResult({ success: false, message: "File tidak bisa dibaca." });
    }
    input.value = "";
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {threads && (
          <button
            type="button"
            onClick={handleExport}
            disabled={!threads.length}
            className="btn btn-neutral"
          >
            {exportLabel}
          </button>
        )}
        {onImport && (
          <label className="btn btn-neutral focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand">
            Impor JSON
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleImport}
              className="sr-only"
            />
          </label>
        )}
      </div>
      {result && (
        <p
          role="status"
          className={`text-sm ${result.success ? "text-brand" : "text-danger"}`}
        >
          {result.message}
        </p>
      )}
    </div>
  );
}

export default JsonTransfer;
