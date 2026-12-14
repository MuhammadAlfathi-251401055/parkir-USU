import useNow from "../hooks/useNow";
import { ageText, formatDateTime, freshness } from "../utils/time";

const colors = {
  fresh: "bg-green-100 text-green-ink",
  aging: "bg-orange-100 text-orange-ink",
  old: "bg-red-100 text-red-ink",
  unknown: "bg-gray-200 text-gray-ink",
};

// Waktu dan usia data
function UpdateInfo({ parking }) {
  const now = useNow();
  const { updatedAt } = parking;
  const updated = updatedAt && updatedAt !== "Belum diperbarui";

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
      <span>
        {updated
          ? `Diperbarui pada ${formatDateTime(updatedAt)}`
          : "Belum diperbarui"}
      </span>
      {updated && (
        <span
          className={`rounded-full px-2 py-0.5 font-semibold ${colors[freshness(updatedAt, now)]}`}
        >
          {ageText(updatedAt, now)}
        </span>
      )}
    </div>
  );
}

export default UpdateInfo;
