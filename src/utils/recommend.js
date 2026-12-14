import { distanceMeters } from "./geo";
import { statusLabel, USABLE } from "./status";

// Urutkan lokasi terdekat
export function recommend(list, destination, vehicle) {
  const statusKey = vehicle === "car" ? "carStatus" : "motorcycleStatus";
  const results = [];
  const excluded = [];

  for (const parking of list) {
    const status = parking[statusKey];
    const meters = distanceMeters(destination, parking);
    const why = !USABLE.includes(status)
      ? statusLabel(status)
      : meters === null
        ? "Koordinat belum tersedia"
        : null;

    if (why) excluded.push({ parking, status, why });
    else results.push({ parking, status, meters });
  }

  results.sort((a, b) => a.meters - b.meters);
  return { results, excluded };
}
