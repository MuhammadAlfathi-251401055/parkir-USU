import { cleanPermissions } from "./accounts";
import { isValidPoint } from "./geo";

export const USERNAME_PATTERN = /^[A-Za-z0-9._-]{3,30}$/;
const PHOTO_PATTERN = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const COUNT_MAX = 99999;

// Buang karakter kontrol
export const cleanText = (value, max) =>
  String(value ?? "")
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, max);

const sameName = (list, id, name) =>
  list.some(
    (item) => item.id !== id && item.name.toLowerCase() === name.toLowerCase(),
  );

// Validasi lokasi parkir
export function validateParking(values, list) {
  const name = String(values.name ?? "").trim();
  const notes = String(values.notes ?? "").trim();
  const photo = values.photo ?? "";
  const { lat, lng } = values.location ?? {};

  if (!name) return { message: "Nama lokasi wajib diisi." };
  if (name.length > 80) return { message: "Nama lokasi maksimal 80 karakter." };
  if (sameName(list, values.id, name)) {
    return { message: "Nama lokasi sudah dipakai." };
  }
  if (!isValidPoint({ lat, lng })) {
    return { message: "Tandai titik lokasi di peta." };
  }
  if (notes.length > 500) {
    return { message: "Petunjuk akses maksimal 500 karakter." };
  }
  if (photo !== "" && !PHOTO_PATTERN.test(photo)) {
    return { message: "Format foto tidak valid." };
  }

  return { data: { name, lat, lng, photo, notes } };
}

// Validasi akun
export function validateUser(values, users, parkingList) {
  const existing = users.find((item) => item.id === values.id);
  const name = String(values.name ?? "").trim();
  const username = String(values.username ?? "").trim();
  const password = String(values.password ?? "");
  const role = existing?.role ?? values.role;
  const parkingId = Number(values.parkingId);
  const level = existing?.level === "super" ? "super" : "standard";
  const permissions = cleanPermissions(values.permissions ?? existing?.permissions);
  if (permissions.officers !== "all") {
    permissions.officers = permissions.officers.filter((id) =>
      users.some((item) => item.id === id && item.role === "officer"),
    );
  }

  if (!name || !username) return { message: "Nama dan username wajib diisi." };
  if (name.length > 60) return { message: "Nama maksimal 60 karakter." };
  if (!USERNAME_PATTERN.test(username)) {
    return {
      message: "Username 3-30 karakter: huruf, angka, titik, garis bawah, atau strip.",
    };
  }
  if (
    users.some(
      (item) =>
        item.id !== values.id &&
        item.username.toLowerCase() === username.toLowerCase(),
    )
  ) {
    return { message: "Username sudah dipakai." };
  }
  if ((!existing || password) && (password.length < 6 || password.length > 128)) {
    return { message: "Password 6-128 karakter." };
  }
  if (!["admin", "officer"].includes(role)) {
    return { message: "Peran wajib dipilih." };
  }
  if (
    role === "officer" &&
    !parkingList.some((item) => item.id === parkingId)
  ) {
    return { message: "Lokasi tugas petugas wajib dipilih." };
  }
  if (
    role === "admin" &&
    level === "standard" &&
    permissions.actions.includes("read") &&
    permissions.officers.length === 0
  ) {
    return { message: "Pilih petugas yang boleh diakses, atau semua petugas." };
  }

  return {
    password,
    data: {
      name,
      username,
      role,
      ...(role === "admin" && { level }),
      ...(role === "admin" && level === "standard" && { permissions }),
      ...(role === "officer" && { parkingId }),
    },
  };
}

// Validasi status parkir
export function validateStatus(values) {
  const levels = ["empty", "available", "almost_full", "full", "closed"];
  const reason = String(values.reason ?? "").trim();
  const statusNote = String(values.statusNote ?? "").trim();
  const count = (value) =>
    String(value ?? "").trim() === "" ? "" : Number(value);
  const carCount = count(values.carCount);
  const motorCount = count(values.motorCount);

  if (
    !levels.includes(values.carStatus) ||
    !levels.includes(values.motorcycleStatus)
  ) {
    return { message: "Status parkir tidak valid." };
  }
  const closed = [values.carStatus, values.motorcycleStatus].includes("closed");

  if (closed && !reason) return { message: "Alasan ditutup wajib diisi." };
  if (
    [carCount, motorCount].some(
      (n) => n !== "" && !(Number.isInteger(n) && n >= 0 && n <= COUNT_MAX),
    )
  ) {
    return {
      message: `Perkiraan kendaraan harus angka bulat 0-${COUNT_MAX}.`,
    };
  }
  if (reason.length > 200 || statusNote.length > 500) {
    return { message: "Alasan maksimal 200 dan catatan maksimal 500 karakter." };
  }

  return {
    data: {
      reason: closed ? reason : "",
      carStatus: values.carStatus,
      motorcycleStatus: values.motorcycleStatus,
      carCount,
      motorCount,
      statusNote,
    },
  };
}
