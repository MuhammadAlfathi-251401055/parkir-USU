import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { supabase } from "../lib/supabase";
import { useAuth } from "./AuthContext";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id;
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (!userId) return undefined;

    let active = true;

    const load = async () => {
      const { data, error } = await supabase
        .from("notifications")
        .select("id, title, body, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Gagal memuat notifikasi:", error.message);
        return;
      }

      if (active) setItems(data);
    };

    load();

    const channel = supabase
      .channel(`notifications-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        load,
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [userId]);

  // Hapus satu notifikasi
  const remove = async (id) => {
    const { error } = await supabase
      .from("notifications")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Gagal menghapus notifikasi:", error.message);
      return false;
    }

    setItems((list) => list.filter((item) => item.id !== id));
    return true;
  };

  // Hapus semua notifikasi
  const clear = async () => {
    const { error } = await supabase
      .from("notifications")
      .delete()
      .eq("user_id", userId);

    if (error) {
      console.error("Gagal menghapus notifikasi:", error.message);
      return false;
    }

    setItems([]);
    return true;
  };

  return (
    <NotificationContext.Provider value={{ items, remove, clear }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotifications harus digunakan di dalam NotificationProvider.",
    );
  }

  return context;
}
