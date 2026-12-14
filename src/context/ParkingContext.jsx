import { createContext, useContext } from "react";
import { parkingData } from "../data/parkingData";
import { DUPLICATE_WINDOW_MS, HISTORY_LIMIT } from "../config";
import { jsonList, load, update, useStored, save } from "../utils/store";
import { isAdmin, sessionUser } from "../utils/accounts";
import { logActivity } from "../utils/activity";
import { statusLabel } from "../utils/status";
import { toTime } from "../utils/time";
import { validateParking, validateStatus } from "../utils/validate";

const ParkingContext = createContext(null);

const STORAGE_KEYS = {
  parking: "parking_data_v3",
  session: "parking_session_status_v2",
  history: "parking_history_v2",
};

const STORAGE_FULL = "Penyimpanan penuh atau diblokir. Perubahan tidak disimpan.";
const DENIED = { success: false, message: "Akses ditolak." };
const EXPIRED = { success: false, message: "Sesi berakhir. Silakan login ulang." };
const NOT_FOUND = { success: false, message: "Lokasi parkir tidak ditemukan." };

const getInitialParkingData = () =>
  parkingData.map((parking) => ({ ...parking }));

const parseSavedList = jsonList(getInitialParkingData);

// Waktu pembaruan dalam format ISO
const normalizeTime = (value) => {
  const at = toTime(value);
  return Number.isNaN(at) ? "Belum diperbarui" : new Date(at).toISOString();
};

const parseParking = (raw, drop) => {
  if (raw === null) return getInitialParkingData();

  return parseSavedList(raw, drop)
    .map((parking) => {
      const updatedAt = normalizeTime(parking.updatedAt);

      return {
        // Data tersimpan
        ...parkingData.find((item) => item.id === parking.id),
        ...parking,
        officer: parking.officer || "Belum ada petugas",
        updatedAt,
        ...(updatedAt === "Belum diperbarui" && {
          carStatus: "empty",
          motorcycleStatus: "empty",
        }),
      };
    })
    .filter((parking) => parking.id != null && typeof parking.name === "string");
};

const parseSession = (raw) => (raw === "ended" ? "ended" : "active");
const parseHistory = jsonList(
  () => [],
  (entry) => entry?.parkingId != null && (!entry.next || Boolean(entry.prev)),
);
// Bagian status yang dicatat di riwayat
const snapshot = (item) => ({
  carStatus: item.carStatus,
  motorcycleStatus: item.motorcycleStatus,
  carCount: item.carCount ?? "",
  motorCount: item.motorCount ?? "",
  reason: item.reason ?? "",
  statusNote: item.statusNote ?? "",
});

// Catat riwayat
function addHistory(records, user) {
  const at = new Date().toISOString();
  const by = { id: user?.id, name: user?.name, role: user?.role };

  return update(STORAGE_KEYS.history, parseHistory, (current) => {
    const counts = {};
    return [
      ...records.map((record, index) => ({
        id: `${Date.now()}-${record.parkingId}-${index}`,
        at,
        by,
        ...record,
      })),
      ...current,
    ].filter((entry) => {
      counts[entry.parkingId] = (counts[entry.parkingId] ?? 0) + 1;
      return counts[entry.parkingId] <= HISTORY_LIMIT;
    });
  });
}

const saveParkingList = (change) =>
  update(STORAGE_KEYS.parking, parseParking, change);

export function ParkingProvider({ children }) {
  const parkingList = useStored(STORAGE_KEYS.parking, parseParking);
  const sessionStatus = useStored(STORAGE_KEYS.session, parseSession);
  const history = useStored(STORAGE_KEYS.history, parseHistory);

  // Ubah status
  const updateParkingStatus = (id, values) => {
    const user = sessionUser();
    if (!user) return EXPIRED;
    const admin = isAdmin(user);

    if (!admin && (user.role !== "officer" || user.parkingId !== id)) {
      return {
        success: false,
        message: "Anda hanya dapat mengubah lokasi tugas Anda.",
      };
    }
    if (!admin && load(STORAGE_KEYS.session, parseSession) !== "active") {
      return { success: false, message: "Sesi wisuda telah berakhir." };
    }

    const { data, message } = validateStatus(values);
    if (!data) return { success: false, message };

    let previous;
    let unchanged = false;
    const saved = saveParkingList((list) => {
      previous = list.find((item) => item.id === id);
      if (!previous) return list;

      // Abaikan kirim ulang
      unchanged =
        previous.officer === user.name &&
        Date.now() - toTime(previous.updatedAt) < DUPLICATE_WINDOW_MS &&
        JSON.stringify(snapshot(previous)) === JSON.stringify(snapshot(data));
      if (unchanged) return list;

      return list.map((item) =>
        item.id === id
          ? {
              ...item,
              ...data,
              officer: user.name,
              updatedAt: new Date().toISOString(),
            }
          : item,
      );
    });

    if (!previous) {
      return { success: false, message: "Lokasi parkir tidak ditemukan." };
    }
    if (unchanged) {
      return { success: true, message: "Tidak ada perubahan untuk disimpan." };
    }
    if (!saved) return { success: false, message: STORAGE_FULL };

    const logged = addHistory(
      [
        {
          parkingId: id,
          action: "status",
          prev: snapshot(previous),
          next: snapshot(data),
        },
      ],
      user,
    );

    logActivity(
      user,
      "status",
      `${previous.name}: mobil ${statusLabel(data.carStatus)}, motor ${statusLabel(data.motorcycleStatus)}`,
    );

    return {
      success: true,
      message: logged
        ? "Status parkir berhasil diperbarui."
        : "Status disimpan, tetapi riwayat gagal dicatat.",
    };
  };

  // Foto lokasi
  const updateParkingPhoto = (id, photo) => {
    const user = sessionUser();
    if (!user) return EXPIRED;
    const allowed =
      isAdmin(user) || (user.role === "officer" && user.parkingId === id);
    if (!allowed) return DENIED;
    if (!load(STORAGE_KEYS.parking, parseParking).some((item) => item.id === id)) {
      return NOT_FOUND;
    }
    if (photo !== "" && !/^data:image\/(jpeg|png|webp);base64,/.test(photo)) {
      return { success: false, message: "Format foto tidak valid." };
    }

    const saved = saveParkingList((list) =>
      list.map((item) => (item.id === id ? { ...item, photo } : item)),
    );
    if (!saved) return { success: false, message: STORAGE_FULL };

    addHistory([{ parkingId: id, action: "photo" }], user);
    logActivity(
      user,
      "location_edit",
      `Foto ${load(STORAGE_KEYS.parking, parseParking).find((item) => item.id === id)?.name ?? id}`,
    );
    return { success: true };
  };

  // Sesi wisuda dan reset
  const changeSession = (value, action) => {
    const user = sessionUser();
    if (!user) return EXPIRED;
    if (!isAdmin(user)) return DENIED;

    if (!save(STORAGE_KEYS.session, value)) {
      return { success: false, message: STORAGE_FULL };
    }

    logActivity(user, action);
    return { success: true };
  };

  const endGraduationSession = () => changeSession("ended", "session_end");

  const startGraduationSession = () => changeSession("active", "session_start");

  const resetParkingData = () => {
    const user = sessionUser();
    if (!user) return EXPIRED;
    if (!isAdmin(user)) return DENIED;

    let records = [];
    const saved = saveParkingList((list) =>
      list.map((item) => {
        const next = {
          ...item,
          carStatus: "empty",
          motorcycleStatus: "empty",
          carCount: "",
          motorCount: "",
          reason: "",
          statusNote: "",
          officer: user.name,
          updatedAt: new Date().toISOString(),
        };
        records.push({
          parkingId: item.id,
          action: "reset",
          prev: snapshot(item),
          next: snapshot(next),
        });
        return next;
      }),
    );
    if (!saved) return { success: false, message: STORAGE_FULL };
    addHistory(records, user);
    logActivity(user, "reset", `${records.length} lokasi dikosongkan`);
    return { success: true };
  };

  // Tambah dan ubah lokasi
  const saveParking = (values) => {
    const user = sessionUser();
    if (!user) return EXPIRED;
    if (!isAdmin(user)) return DENIED;
    const list = load(STORAGE_KEYS.parking, parseParking);
    const { data, message } = validateParking(values, list);
    if (!data) return { success: false, message };

    const old = list.find((item) => item.id === values.id);
    if (values.id != null && !old) return NOT_FOUND;
    if (old && Object.keys(data).every((key) => (old[key] ?? "") === data[key])) {
      return { success: true };
    }

    const id = values.id ?? Date.now();
    const saved = saveParkingList((current) =>
      values.id
        ? current.map((item) => (item.id === id ? { ...item, ...data } : item))
        : [
            ...current,
            {
              ...data,
              id,
              carStatus: "empty",
              motorcycleStatus: "empty",
              officer: "Belum ada petugas",
              updatedAt: "Belum diperbarui",
            },
          ],
    );
    if (!saved) return { success: false, message: STORAGE_FULL };

    addHistory(
      [{ parkingId: id, action: values.id ? "edit" : "create" }],
      user,
    );
    logActivity(user, values.id ? "location_edit" : "location_create", data.name);
    return { success: true };
  };

  // Hapus lokasi beserta riwayatnya
  const deleteParking = (id) => {
    const user = sessionUser();
    if (!user) return EXPIRED;
    if (!isAdmin(user)) return DENIED;
    const name = load(STORAGE_KEYS.parking, parseParking).find((item) => item.id === id)?.name;
    if (!saveParkingList((list) => list.filter((item) => item.id !== id))) {
      return { success: false, message: STORAGE_FULL };
    }
    update(STORAGE_KEYS.history, parseHistory, (list) =>
      list.filter((entry) => entry.parkingId !== id),
    );
    logActivity(user, "location_delete", name ?? String(id));
    return { success: true };
  };

  return (
    <ParkingContext.Provider
      value={{
        parkingList,
        sessionStatus,
        history,
        updateParkingStatus,
        startGraduationSession,
        endGraduationSession,
        resetParkingData,
        saveParking,
        deleteParking,
        updateParkingPhoto,
      }}
    >
      {children}
    </ParkingContext.Provider>
  );
}

export function useParking() {
  const context = useContext(ParkingContext);

  if (!context) {
    throw new Error("useParking harus digunakan di dalam ParkingProvider.");
  }

  return context;
}
