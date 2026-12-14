import { createContext, useContext, useEffect, useState } from "react";
import { parkingData } from "../data/parkingData";
import { validateParking, validateStatus } from "../utils/validate";

const ParkingContext = createContext(null);

const STORAGE_KEYS = {
  parking: "parking_data_v2",
  session: "parking_session_status",
  reports: "parking_reports",
  notices: "parking_notices",
};

const getInitialParkingData = () =>
  parkingData.map((parking) => ({ ...parking }));

const getSavedParkingData = () => {
  try {
    const savedData = localStorage.getItem(STORAGE_KEYS.parking);

    if (!savedData) return getInitialParkingData();

    const parsedData = JSON.parse(savedData);

    if (!Array.isArray(parsedData)) return getInitialParkingData();

    return parsedData.map((parking) => ({
      // Data tersimpan
      ...parkingData.find((item) => item.id === parking.id),
      ...parking,
      officer: parking.officer || "Belum ada petugas",
      updatedAt: parking.updatedAt || "Belum diperbarui",
      ...((!parking.updatedAt || parking.updatedAt === "Belum diperbarui") && {
        carStatus: "empty",
        motorcycleStatus: "empty",
      }),
    }));
  } catch {
    return getInitialParkingData();
  }
};

const getInitialSessionStatus = () => {
  const savedStatus = localStorage.getItem(STORAGE_KEYS.session);

  return savedStatus === "ended" ? "ended" : "active";
};

const readList = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? [];
  } catch {
    return [];
  }
};

const now = () =>
  new Date().toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" });

export function ParkingProvider({ children }) {
  const [parkingList, setParkingList] = useState(getSavedParkingData);
  const [sessionStatus, setSessionStatus] = useState(getInitialSessionStatus);

  const [reports, setReports] = useState(() => readList(STORAGE_KEYS.reports));

  const [notices, setNotices] = useState(() => readList(STORAGE_KEYS.notices));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.notices, JSON.stringify(notices));
  }, [notices]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.reports, JSON.stringify(reports));
  }, [reports]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.parking, JSON.stringify(parkingList));
    } catch {
      window.alert("Penyimpanan penuh. Hapus sebagian foto lokasi.");
    }
  }, [parkingList]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.session, sessionStatus);
  }, [sessionStatus]);

  // Sinkronisasi antar-tab
  useEffect(() => {
    const sync = () => {
      setParkingList(getSavedParkingData());
      setSessionStatus(getInitialSessionStatus());
      setReports(readList(STORAGE_KEYS.reports));
      setNotices(readList(STORAGE_KEYS.notices));
    };

    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  // Ubah status
  const updateParkingStatus = (id, values, user) => {
    const isAdmin = user?.role === "admin";

    if (!isAdmin && (user?.role !== "officer" || user.parkingId !== id)) {
      return {
        success: false,
        message: "Anda hanya dapat mengubah lokasi tugas Anda.",
      };
    }
    if (!isAdmin && sessionStatus !== "active") {
      return { success: false, message: "Sesi wisuda telah berakhir." };
    }
    if (!parkingList.some((item) => item.id === id)) {
      return { success: false, message: "Lokasi parkir tidak ditemukan." };
    }

    const { data, message } = validateStatus(values);
    if (!data) return { success: false, message };

    setParkingList((currentList) =>
      currentList.map((item) =>
        item.id === id
          ? { ...item, ...data, officer: user.name, updatedAt: now() }
          : item,
      ),
    );

    return { success: true, message: "Status parkir berhasil diperbarui." };
  };

  // Foto lokasi
  const updateParkingPhoto = (id, photo, user) => {
    const allowed =
      user?.role === "admin" ||
      (user?.role === "officer" && user.parkingId === id);
    if (!allowed) return;

    setParkingList((currentList) =>
      currentList.map((item) => (item.id === id ? { ...item, photo } : item)),
    );
  };

  // Laporan petugas
  const sendReport = (text, user) => {
    const parking = parkingList.find((item) => item.id === user?.parkingId);
    const message = text.trim();
    if (!message) return { success: false, message: "Pesan wajib diisi." };

    setReports((current) => [
      {
        id: Date.now(),
        officer: user.name,
        parkingName: parking?.name ?? "Tanpa lokasi",
        message,
        createdAt: new Date().toLocaleString("id-ID", {
          dateStyle: "short",
          timeStyle: "short",
        }),
        done: false,
      },
      ...current,
    ]);

    return { success: true, message: "Pesan terkirim ke admin." };
  };

  // Pesan admin
  const sendNotice = (text, officerId, user) => {
    const message = text.trim();
    if (user?.role !== "admin")
      return { success: false, message: "Akses ditolak." };
    if (!message) return { success: false, message: "Pesan wajib diisi." };

    setNotices((current) => [
      {
        id: Date.now(),
        officerId,
        message,
        createdAt: new Date().toLocaleString("id-ID", {
          dateStyle: "short",
          timeStyle: "short",
        }),
      },
      ...current,
    ]);

    return { success: true, message: "Pesan terkirim." };
  };

  const deleteNotice = (id) => {
    setNotices((current) => current.filter((item) => item.id !== id));
  };

  const toggleReport = (id) => {
    setReports((current) =>
      current.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item,
      ),
    );
  };

  const deleteReport = (id) => {
    setReports((current) => current.filter((item) => item.id !== id));
  };

  const endGraduationSession = () => {
    setSessionStatus("ended");
  };

  const startGraduationSession = () => {
    setSessionStatus("active");
  };

  const resetParkingData = (user) => {
    if (user?.role !== "admin") return;

    setParkingList((currentList) =>
      currentList.map((item) => ({
        ...item,
        carStatus: "empty",
        motorcycleStatus: "empty",
        carCount: "",
        motorCount: "",
        reason: "",
        statusNote: "",
        officer: user.name,
        updatedAt: now(),
      })),
    );
  };

  // Tambah dan ubah lokasi
  const saveParking = (values) => {
    const { data, message } = validateParking(values, parkingList);
    if (!data) return { success: false, message };

    setParkingList((currentList) =>
      values.id
        ? currentList.map((item) =>
            item.id === values.id ? { ...item, ...data } : item,
          )
        : [
            ...currentList,
            {
              ...data,
              id: Date.now(),
              carStatus: "empty",
              motorcycleStatus: "empty",
              officer: "Belum ada petugas",
              updatedAt: "Belum diperbarui",
            },
          ],
    );

    return { success: true };
  };

  // Hapus lokasi
  const deleteParking = (id) => {
    setParkingList((currentList) =>
      currentList.filter((item) => item.id !== id),
    );
    return { success: true };
  };

  return (
    <ParkingContext.Provider
      value={{
        parkingList,
        sessionStatus,
        updateParkingStatus,
        startGraduationSession,
        endGraduationSession,
        resetParkingData,
        saveParking,
        deleteParking,
        updateParkingPhoto,
        reports,
        sendReport,
        toggleReport,
        deleteReport,
        notices,
        sendNotice,
        deleteNotice,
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
