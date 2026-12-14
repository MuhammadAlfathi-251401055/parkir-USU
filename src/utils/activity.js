import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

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

export async function logActivity(actor, action, detail = "") {
  if (!actor?.id) return false;

  const { error } = await supabase
    .from("activity_logs")
    .insert({
      actor_id: actor.id,
      actor_name: actor.name,
      actor_role: actor.role,
      action,
      detail: String(detail).slice(0, 200),
    });

  if (error) {
    console.error("Gagal menyimpan aktivitas:", error.message);
    return false;
  }

  return true;
}

const mapActivity = (entry) => ({
  id: entry.id,
  at: entry.created_at,
  by: entry.actor_id
    ? {
        id: entry.actor_id,
        name: entry.actor_name,
        role: entry.actor_role,
      }
    : null,
  action: entry.action,
  detail: entry.detail ?? "",
});

export function useActivity() {
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    let active = true;

    const fetchActivities = async () => {
      const { data, error } = await supabase
        .from("activity_logs")
        .select(
          "id, actor_id, actor_name, actor_role, action, detail, created_at",
        )
        .order("created_at", { ascending: false })
        .limit(ACTIVITY_LIMIT);

      if (error) {
        console.error("Gagal memuat aktivitas:", error.message);
        return;
      }

      if (active) {
        setEntries(data.map(mapActivity));
      }
    };

    fetchActivities();

    const channel = supabase
      .channel("activity-logs-realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "activity_logs",
        },
        fetchActivities,
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  return entries;
}