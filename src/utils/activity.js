import { newId } from "./chat";
import { jsonList, update, useStored } from "./store";

export const ACTIVITY_KEY = "parking_activity";
export const ACTIVITY_LIMIT = 300;

export const ACTION_LABELS = {
  login: "Login",
  login_failed: "Login gagal",
  logout: "Logout",
  status: "Status parkir",
  reset: "Reset status",
  session_start: "Mulai sesi wisuda",
  session_end: "Akhiri sesi wisuda",
  location_create: "Tambah lokasi",
  location_edit: "Ubah lokasi",
  location_delete: "Hapus lokasi",
  destination_save: "Simpan gedung tujuan",
  destination_delete: "Hapus gedung tujuan",
  user_create: "Buat akun",
  user_edit: "Ubah akun",
  user_delete: "Hapus akun",
  permission: "Ubah hak akses",
};

const parseActivity = jsonList(
  () => [],
  (e) =>
    typeof e?.id === "string" &&
    typeof e.at === "string" &&
    typeof e.action === "string",
);

// Catat aktivitas
export function logActivity(actor, action, detail = "") {
  const entry = {
    id: newId(),
    at: new Date().toISOString(),
    by: actor
      ? { id: actor.id, name: actor.name, role: actor.role }
      : null,
    action,
    detail: String(detail).slice(0, 200),
  };

  return update(ACTIVITY_KEY, parseActivity, (list) =>
    [entry, ...list].slice(0, ACTIVITY_LIMIT),
  );
}

export const useActivity = () => useStored(ACTIVITY_KEY, parseActivity);