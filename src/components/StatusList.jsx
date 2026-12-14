import StatusBadge from "./StatusBadge";

const statusInfo = [
  ["empty", "Bisa dipakai, belum ada kendaraan."],
  ["available", "Bisa dipakai, tempat masih tersedia."],
  ["almost_full", "Bisa dipakai, tetapi tempat mulai terbatas."],
  ["full", "Tidak bisa dipakai karena tempat sudah penuh."],
  ["closed", "Tidak bisa dipakai, alasannya tertera di kartu lokasi."],
];

function StatusList() {
  return (
    <ul className="space-y-3">
      {statusInfo.map(([status, text]) => (
        <li
          key={status}
          className="flex flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:gap-4"
        >
          <span className="sm:w-32 sm:shrink-0">
            <StatusBadge status={status} />
          </span>
          <p className="text-sm text-muted">{text}</p>
        </li>
      ))}
    </ul>
  );
}

export default StatusList;
