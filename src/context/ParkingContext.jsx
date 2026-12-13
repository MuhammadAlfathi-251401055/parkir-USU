import { createContext, useContext, useEffect, useState } from "react";
import { parkingData } from "../data/parkingData";

const ParkingContext = createContext(null);

const STORAGE_KEYS = {
  parking: "parking_data",
  session: "parking_session_status",
};

const getInitialParkingData = () =>
  parkingData.map((parking) => ({ ...parking }));

const getSavedParkingData = () => {
  try {
    const savedData = localStorage.getItem(STORAGE_KEYS.parking);

    if (!savedData) return getInitialParkingData();

    const parsedData = JSON.parse(savedData);

    if (!Array.isArray(parsedData) || parsedData.length === 0) {
      return getInitialParkingData();
    }

    return parsedData.map((parking) => ({
      ...parking,
      officer: parking.officer || "Belum ada petugas",
      updatedAt: parking.updatedAt || "Belum diperbarui",
    }));
  } catch {
    return getInitialParkingData();
  }
};

const getInitialSessionStatus = () => {
  const savedStatus = localStorage.getItem(STORAGE_KEYS.session);

  return savedStatus === "ended" ? "ended" : "active";
};

export function ParkingProvider({ children }) {
  const [parkingList, setParkingList] = useState(getSavedParkingData);
  const [sessionStatus, setSessionStatus] = useState(
    getInitialSessionStatus
  );

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.parking,
      JSON.stringify(parkingList)
    );
  }, [parkingList]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.session, sessionStatus);
  }, [sessionStatus]);

  const updateParkingStatus = (
    id,
    vehicleType,
    status,
    officerName,
    assignedParkingId
  ) => {
    // Petugas hanya boleh mengubah lokasi tugasnya.
    if (
      assignedParkingId == null ||
      id !== assignedParkingId
    ) {
      return {
        success: false,
        message:
          "Anda hanya dapat mengubah lokasi parkir yang menjadi tugas Anda.",
      };
    }

    if (sessionStatus !== "active") {
      return {
        success: false,
        message: "Sesi wisuda telah berakhir.",
      };
    }

    if (!["car", "motorcycle"].includes(vehicleType)) {
      return {
        success: false,
        message: "Jenis kendaraan tidak valid.",
      };
    }

    if (!["available", "almost_full", "full"].includes(status)) {
      return {
        success: false,
        message: "Status parkir tidak valid.",
      };
    }

    const parking = parkingList.find((item) => item.id === id);

    if (!parking) {
      return {
        success: false,
        message: "Lokasi parkir tidak ditemukan.",
      };
    }

    const statusKey =
      vehicleType === "car" ? "carStatus" : "motorcycleStatus";

    if (parking[statusKey] === status) {
      return {
        success: false,
        message: "Status parkir tidak mengalami perubahan.",
      };
    }

    const currentTime = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

    setParkingList((currentList) =>
      currentList.map((item) =>
        item.id === id
          ? {
              ...item,
              [statusKey]: status,
              updatedAt: currentTime,
              officer: officerName || "Petugas",
            }
          : item
      )
    );

    return {
      success: true,
      message: "Status parkir berhasil diperbarui.",
    };
  };

  const endGraduationSession = () => {
    setSessionStatus("ended");
  };

  const startGraduationSession = () => {
    setSessionStatus("active");
  };

  const resetParkingData = () => {
    setParkingList(getInitialParkingData());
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
      }}
    >
      {children}
    </ParkingContext.Provider>
  );
}

export function useParking() {
  const context = useContext(ParkingContext);

  if (!context) {
    throw new Error(
      "useParking harus digunakan di dalam ParkingProvider."
    );
  }

  return context;
}