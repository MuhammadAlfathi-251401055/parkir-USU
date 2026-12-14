// Foto lokasi parkir
function ParkingPhoto({ parking }) {
  const frame = "h-40 w-full rounded-lg sm:h-52";

  if (parking.photo) {
    return (
      <img
        src={parking.photo}
        alt={`Foto ${parking.name}`}
        className={`${frame} object-cover`}
      />
    );
  }

  return (
    <div className="flex h-20 w-full items-center justify-center gap-3 rounded-lg bg-brand-soft text-brand">
      <span
        aria-hidden="true"
        className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand text-xl font-bold text-white"
      >
        P
      </span>
      <span className="text-sm font-medium">Foto belum tersedia</span>
    </div>
  );
}

export default ParkingPhoto;
