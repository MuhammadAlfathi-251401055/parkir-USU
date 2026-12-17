import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { supabase } from "../lib/supabase";
import { DUPLICATE_WINDOW_MS } from "../config";
import { logActivity } from "../utils/activity";
import { statusLabel } from "../utils/status";
import { toTime } from "../utils/time";
import { validateParking, validateStatus } from "../utils/validate";

const ParkingContext = createContext(null);

const DENIED = { success: false, message: "Akses ditolak." };
const EXPIRED = {
  success: false,
  message: "Sesi berakhir. Silakan login ulang.",
};
const NOT_FOUND = {
  success: false,
  message: "Lokasi parkir tidak ditemukan.",
};

const snapshot = (item) => ({
  carStatus: item.carStatus,
  motorcycleStatus: item.motorcycleStatus,
  carCount: item.carCount ?? "",
  motorCount: item.motorCount ?? "",
  reason: item.reason ?? "",
  statusNote: item.statusNote ?? "",
});

const mapParking = (item) => ({
  id: item.id,
  name: item.name,
  lat: Number(item.lat),
  lng: Number(item.lng),
  carStatus: item.car_status,
  motorcycleStatus: item.motorcycle_status,
  carCount: item.car_count ?? "",
  motorCount: item.motor_count ?? "",
  notes: item.notes ?? "",
  reason: item.reason ?? "",
  statusNote: item.status_note ?? "",
  photo: item.photo ?? "",
  officer: item.officer_name ?? "Belum ada petugas",
  updatedAt: item.updated_at ?? "Belum diperbarui",
});

const mapHistory = (item) => ({
  id: item.id,
  parkingId: item.parking_id,
  action: item.action,
  prev: item.prev,
  next: item.next,
  at: item.created_at,
  by: {
    id: item.actor_id,
    name: item.actor_name,
    role: item.actor_role,
  },
});

async function getCurrentActor() {
  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError || !authData.user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("id, name, username, role, parking_id")
    .eq("id", authData.user.id)
    .single();

  if (error || !data) return null;

  return {
    id: data.id,
    name: data.name,
    username: data.username,
    role: data.role,
    parkingId: data.parking_id,
  };
}

async function insertHistory(records, actor) {
  if (!records.length || !actor) return false;

  const entries = records.map((record) => ({
    parking_id: record.parkingId,
    action: record.action,
    prev: record.prev ?? null,
    next: record.next ?? null,
    actor_id: actor.id,
    actor_name: actor.name,
    actor_role: actor.role,
  }));

  const { error } = await supabase
    .from("parking_history")
    .insert(entries);

  if (error) {
    console.error("Gagal menyimpan riwayat:", error.message);
    return false;
  }

  return true;
}

// Unggah foto
async function uploadParkingPhoto(parkingId, photo) {
  if (!photo) return null;

  if (!photo.startsWith("data:image/")) {
    return photo;
  }

  const response = await fetch(photo);

  if (!response.ok) {
    throw new Error("Gagal membaca file foto.");
  }

  const blob = await response.blob();
  const extension = blob.type.split("/")[1] || "jpg";
  const filePath = `${parkingId}/${Date.now()}.${extension}`;

  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  console.log("DEBUG UPLOAD FOTO:", {
    userId: authData?.user?.id,
    authError: authError?.message,
    parkingId,
    filePath,
    bucket: "parking-photos",
    contentType: blob.type,
  });

  if (authError || !authData?.user) {
    throw new Error(
      authError?.message || "Sesi pengguna tidak ditemukan.",
    );
  }

  const { data: uploadData, error } = await supabase.storage
    .from("parking-photos")
    .upload(filePath, blob, {
      contentType: blob.type,
      upsert: false,
    });

  if (error) {
    console.error("DETAIL ERROR STORAGE:", {
      message: error.message,
      name: error.name,
      statusCode: error.statusCode,
      error: error.error,
      filePath,
      userId: authData.user.id,
    });

    throw error;
  }

  console.log("UPLOAD FOTO BERHASIL:", uploadData);

  const { data } = supabase.storage
    .from("parking-photos")
    .getPublicUrl(filePath);

  return data.publicUrl;
}

export function ParkingProvider({ children }) {
  const [parkingList, setParkingList] = useState([]);
  const [sessionStatus, setSessionStatus] = useState("active");
  const [history, setHistory] = useState([]);
  const [sessionKnown, setSessionKnown] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  const loadParkingData = useCallback(async () => {
    const [parkingResult, sessionResult, historyResult] =
      await Promise.all([
        supabase
          .from("parking_locations")
          .select("*")
          .order("id"),

        supabase
          .from("app_settings")
          .select("value")
          .eq("key", "graduation_session")
          .maybeSingle(),

        supabase
          .from("parking_history")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(600),
      ]);

    const failed = Boolean(parkingResult.error || sessionResult.error);
    setLoadFailed(failed);
    if (!failed) setLoaded(true);

    if (parkingResult.error) {
      console.error(
        "Gagal memuat lokasi parkir:",
        parkingResult.error.message,
      );
    } else {
      setParkingList(parkingResult.data.map(mapParking));
    }

    if (sessionResult.error) {
      console.error(
        "Gagal memuat sesi wisuda:",
        sessionResult.error.message,
      );
    } else {
      setSessionKnown(Boolean(sessionResult.data?.value?.status));
      setSessionStatus(
        sessionResult.data?.value?.status === "ended"
          ? "ended"
          : "active",
      );
    }

    if (historyResult.error) {
      console.error(
        "Gagal memuat riwayat parkir:",
        historyResult.error.message,
      );
    } else {
      setHistory(historyResult.data.map(mapHistory));
    }
  }, []);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(() => {
      if (active) {
        loadParkingData();
      }
    });

    // Sinkronisasi realtime
    const channel = supabase
      .channel("parking-data-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "parking_locations" },
        loadParkingData,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "parking_history" },
        loadParkingData,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "app_settings" },
        loadParkingData,
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") loadParkingData();
      });

    // Muat ulang saat online atau tab dibuka lagi
    const refresh = () => {
      if (document.visibilityState === "visible") loadParkingData();
    };
    const offline = () => setLoadFailed(true);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("online", refresh);
    window.addEventListener("offline", offline);

    return () => {
      active = false;
      supabase.removeChannel(channel);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("online", refresh);
      window.removeEventListener("offline", offline);
    };
  }, [loadParkingData]);

  // Memperbarui status kendaraan.
  const updateParkingStatus = async (id, values) => {
    const user = await getCurrentActor();

    if (!user) return EXPIRED;

    const allowed =
      user.role === "admin" ||
      (user.role === "officer" &&
        Number(user.parkingId) === Number(id));

    if (!allowed) {
      return {
        success: false,
        message: "Anda hanya dapat mengubah lokasi tugas Anda.",
      };
    }

    if (
      user.role !== "admin" &&
      sessionStatus !== "active"
    ) {
      return {
        success: false,
        message: "Sesi wisuda telah berakhir.",
      };
    }

    const { data, message } = validateStatus(values);

    if (!data) return { success: false, message };

    const previous = parkingList.find(
      (item) => Number(item.id) === Number(id),
    );

    if (!previous) return NOT_FOUND;

    const unchanged =
      previous.officer === user.name &&
      Date.now() - toTime(previous.updatedAt) < DUPLICATE_WINDOW_MS &&
      JSON.stringify(snapshot(previous)) ===
        JSON.stringify(snapshot(data));

    if (unchanged) {
      return {
        success: true,
        message: "Tidak ada perubahan untuk disimpan.",
      };
    }

    const updatedAt = new Date().toISOString();

    const { error } = await supabase
      .from("parking_locations")
      .update({
        car_status: data.carStatus,
        motorcycle_status: data.motorcycleStatus,
        car_count: data.carCount,
        motor_count: data.motorCount,
        reason: data.reason,
        status_note: data.statusNote,
        officer_name: user.name,
        updated_at: updatedAt,
      })
      .eq("id", id);

    if (error) {
      console.error("Gagal memperbarui status:", error.message);
      return {
        success: false,
        message: "Gagal menyimpan status parkir.",
      };
    }

    const logged = await insertHistory(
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

    await logActivity(
      user,
      "status",
      `${previous.name}: mobil ${statusLabel(data.carStatus)}, motor ${statusLabel(data.motorcycleStatus)}`,
    );

    await loadParkingData();

    return {
      success: true,
      message: logged
        ? "Status parkir berhasil diperbarui."
        : "Status disimpan, tetapi riwayat gagal dicatat.",
    };
  };

  // Memperbarui foto lokasi parkir.
  const updateParkingPhoto = async (id, photo) => {
    const user = await getCurrentActor();

    if (!user) return EXPIRED;

    const allowed =
      user.role === "admin" ||
      (user.role === "officer" &&
        Number(user.parkingId) === Number(id));

    if (!allowed) return DENIED;

    const parking = parkingList.find(
      (item) => Number(item.id) === Number(id),
    );

    if (!parking) return NOT_FOUND;

    try {
      const photoUrl = await uploadParkingPhoto(id, photo);

      const { error } = await supabase
        .from("parking_locations")
        .update({ photo: photoUrl })
        .eq("id", id);

      if (error) throw error;

      await insertHistory(
        [{ parkingId: id, action: "photo" }],
        user,
      );

      await logActivity(
        user,
        "location_edit",
        `Foto ${parking.name}`,
      );

      await loadParkingData();

      return {
        success: true,
        message: "Foto berhasil diperbarui.",
      };
    } catch (error) {
      console.error("Gagal memperbarui foto:", {
        message: error.message,
        code: error.code,
        statusCode: error.statusCode,
        details: error.details,
        hint: error.hint,
      });

      return {
        success: false,
        message: error.message || "Gagal menyimpan foto lokasi.",
      };
    }
  };

  // Mengubah status sesi wisuda.
  const changeSession = async (value, action) => {
    const user = await getCurrentActor();

    if (!user) return EXPIRED;
    if (user.role !== "admin") return DENIED;

    const { error } = await supabase
      .from("app_settings")
      .upsert(
        {
          key: "graduation_session",
          value: { status: value },
          updated_at: new Date().toISOString(),
          updated_by: user.id,
        },
        { onConflict: "key" },
      );

    if (error) {
      console.error("Gagal mengubah sesi:", error.message);
      return {
        success: false,
        message: "Gagal mengubah sesi wisuda.",
      };
    }

    await logActivity(user, action);
    await loadParkingData();

    return { success: true };
  };

  const endGraduationSession = () =>
    changeSession("ended", "session_end");

  const startGraduationSession = () =>
    changeSession("active", "session_start");

  // Reset status kendaraan sekaligus foto lokasi.
  const resetParkingData = async () => {
    const user = await getCurrentActor();

    if (!user) return EXPIRED;
    if (user.role !== "admin") return DENIED;

    const records = parkingList.map((item) => ({
      parkingId: item.id,
      action: "reset",
      prev: snapshot(item),
      next: {
        carStatus: "empty",
        motorcycleStatus: "empty",
        carCount: "",
        motorCount: "",
        reason: "",
        statusNote: "",
      },
    }));

    const { error } = await supabase
      .from("parking_locations")
      .update({
        car_status: "empty",
        motorcycle_status: "empty",
        car_count: null,
        motor_count: null,
        reason: "",
        status_note: "",
        photo: null,
        officer_name: user.name,
        updated_at: null,
      })
      .not("id", "is", null);

    if (error) {
      console.error("Gagal mereset parkir:", error.message);
      return {
        success: false,
        message: "Gagal mereset data parkir.",
      };
    }

    await insertHistory(records, user);

    await logActivity(
      user,
      "reset",
      `${records.length} lokasi dikosongkan`,
    );

    await loadParkingData();

    return { success: true };
  };

  // Menambah atau mengubah lokasi parkir.
  const saveParking = async (values) => {
    const user = await getCurrentActor();

    if (!user) return EXPIRED;
    if (user.role !== "admin") return DENIED;

    const { data, message } = validateParking(
      { ...values, photo: "" },
      parkingList,
    );

    if (!data) return { success: false, message };

    const old = parkingList.find(
      (item) => Number(item.id) === Number(values.id),
    );

    if (values.id != null && !old) return NOT_FOUND;

    const sameData =
      old &&
      old.name === data.name &&
      old.lat === data.lat &&
      old.lng === data.lng &&
      old.notes === data.notes &&
      (values.photo ?? old.photo ?? "") === (old.photo ?? "");

    if (sameData) return { success: true };

    try {
      let savedParking;

      const payload = {
        name: data.name,
        lat: data.lat,
        lng: data.lng,
        notes: data.notes,
      };

      if (old) {
        const { data: updated, error } = await supabase
          .from("parking_locations")
          .update(payload)
          .eq("id", old.id)
          .select()
          .single();

        if (error) throw error;
        savedParking = updated;
      } else {
        const { data: created, error } = await supabase
          .from("parking_locations")
          .insert(payload)
          .select()
          .single();

        if (error) throw error;
        savedParking = created;
      }

      const photoUrl = values.photo
        ? await uploadParkingPhoto(savedParking.id, values.photo)
        : null;

      const { data: photoUpdate, error: photoError } = await supabase
        .from("parking_locations")
        .update({ photo: photoUrl })
        .eq("id", savedParking.id)
        .select("id, photo")
        .single();

      if (photoError) throw photoError;

      if (!photoUpdate) {
        throw new Error("Perubahan foto tidak berhasil disimpan.");
      }

      await insertHistory(
        [
          {
            parkingId: savedParking.id,
            action: old ? "edit" : "create",
          },
        ],
        user,
      );

      await logActivity(
        user,
        old ? "location_edit" : "location_create",
        data.name,
      );

      await loadParkingData();

      return {
        success: true,
        message: old
          ? "Lokasi berhasil diperbarui."
          : "Lokasi berhasil ditambahkan.",
      };
    } catch (error) {
      console.error("Gagal menyimpan lokasi:", {
        message: error.message,
        code: error.code,
        statusCode: error.statusCode,
        details: error.details,
        hint: error.hint,
      });

      return {
        success: false,
        message: error.message || "Gagal menyimpan data lokasi.",
      };
    }
  };

  // Menghapus lokasi parkir.
  const deleteParking = async (id) => {
    const user = await getCurrentActor();

    if (!user) return EXPIRED;
    if (user.role !== "admin") return DENIED;

    const parking = parkingList.find(
      (item) => Number(item.id) === Number(id),
    );

    if (!parking) return NOT_FOUND;

    const { error: historyError } = await supabase
      .from("parking_history")
      .delete()
      .eq("parking_id", id);

    if (historyError) {
      console.error("Gagal menghapus riwayat:", historyError.message);
      return {
        success: false,
        message: "Gagal menghapus riwayat lokasi.",
      };
    }

    const { error } = await supabase
      .from("parking_locations")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Gagal menghapus lokasi:", error.message);
      return {
        success: false,
        message: "Gagal menghapus lokasi parkir.",
      };
    }

    await logActivity(user, "location_delete", parking.name);
    await loadParkingData();

    return { success: true };
  };

  const reload = () => {
    setLoadFailed(false);
    return loadParkingData();
  };

  return (
    <ParkingContext.Provider
      value={{
        sessionKnown,
        loaded,
        loadFailed,
        reload,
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
    throw new Error(
      "useParking harus digunakan di dalam ParkingProvider.",
    );
  }

  return context;
}
