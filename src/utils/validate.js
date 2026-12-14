// Validasi lokasi parkir
export function validateParking(values, list) {
  const name = String(values.name ?? "").trim();
  const { lat, lng } = values.location ?? {};

  if (!name) return { message: "Nama lokasi wajib diisi." };
  if (
    list.some(
      (item) =>
        item.id !== values.id && item.name.toLowerCase() === name.toLowerCase(),
    )
  ) {
    return { message: "Nama lokasi sudah dipakai." };
  }
  if (!(Math.abs(lat) <= 90 && Math.abs(lng) <= 180)) {
    return { message: "Tandai titik lokasi di peta." };
  }

  return {
    data: {
      name,
      lat,
      lng,
      photo: values.photo ?? "",
      notes: String(values.notes ?? "").trim(),
    },
  };
}

// Validasi akun
export function validateUser(values, users, parkingList) {
  const existing = users.find((item) => item.id === values.id);
  const name = String(values.name ?? "").trim();
  const username = String(values.username ?? "").trim();
  const password = values.password || existing?.password || "";
  const role = existing?.role ?? values.role;
  const parkingId = Number(values.parkingId);

  if (!name || !username) return { message: "Nama dan username wajib diisi." };
  if (
    users.some((item) => item.id !== values.id && item.username === username)
  ) {
    return { message: "Username sudah dipakai." };
  }
  if (password.length < 6) return { message: "Password minimal 6 karakter." };
  if (!["admin", "officer"].includes(role))
    return { message: "Peran wajib dipilih." };
  if (
    role === "officer" &&
    !parkingList.some((item) => item.id === parkingId)
  ) {
    return { message: "Lokasi tugas petugas wajib dipilih." };
  }

  return {
    data: {
      name,
      username,
      password,
      role,
      ...(role === "officer" && { parkingId }),
    },
  };
}

// Validasi status parkir
export function validateStatus(values) {
  const levels = ["empty", "available", "almost_full", "full", "closed"];
  const reason = String(values.reason ?? "").trim();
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
      (n) => n !== "" && !(Number.isInteger(n) && n >= 0),
    )
  ) {
    return { message: "Perkiraan kendaraan harus angka bulat, minimal 0." };
  }

  return {
    data: {
      reason: closed ? reason : "",
      carStatus: values.carStatus,
      motorcycleStatus: values.motorcycleStatus,
      carCount,
      motorCount,
      statusNote: String(values.statusNote ?? "").trim(),
    },
  };
}
