import { reportProblem, useStorageProblem } from "../utils/store";

// Peringatan penyimpanan
function StorageNotice() {
  const problem = useStorageProblem();
  if (!problem) return null;

  return (
    <div
      role="alert"
      className="fixed inset-x-2 top-2 z-100 mx-auto flex max-w-xl items-center gap-3 rounded-lg border border-danger bg-red-50 p-3 text-sm text-danger shadow-lg"
    >
      <p className="flex-1">{problem}</p>
      <button
        type="button"
        onClick={() => reportProblem("")}
        className="min-h-11 rounded-lg px-3 font-semibold"
      >
        Tutup
      </button>
    </div>
  );
}

export default StorageNotice;
