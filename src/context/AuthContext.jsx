import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { supabase } from "../lib/supabase";
import { logActivity } from "../utils/activity";

const AuthContext = createContext(null);

const getEmail = (username) =>
  `${String(username ?? "").trim().toLowerCase()}@parkir-usu.example.com`;

const mapProfile = (profile) => ({
  id: profile.id,
  name: profile.name,
  username: profile.username,
  role: profile.role,
  parkingId: profile.parking_id,
});

async function getProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, name, username, role, parking_id")
    .eq("id", userId)
    .single();

  if (error) throw error;

  return mapProfile(data);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadSession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (error || !data.session) {
        if (active) {
          setUser(null);
          setLoading(false);
        }
        return;
      }

      try {
        const profile = await getProfile(data.session.user.id);

        if (active) setUser(profile);
      } catch (error) {
        console.error("Gagal memuat profil:", error.message);
        await supabase.auth.signOut();

        if (active) setUser(null);
      }

      if (active) setLoading(false);
    };

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || !session) {
        setUser(null);
        setLoading(false);
        return;
      }

      if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
        Promise.resolve().then(async () => {
          try {
            const profile = await getProfile(session.user.id);

            if (active) setUser(profile);
          } catch (error) {
            console.error("Gagal memuat profil:", error.message);

            if (active) setUser(null);
          } finally {
            if (active) setLoading(false);
          }
        });
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Login menggunakan username dan password.
  const login = async (username, password) => {
    const normalizedUsername = String(username ?? "").trim().toLowerCase();

    if (!normalizedUsername || !password) {
      return {
        success: false,
        message: "Username dan password wajib diisi.",
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: getEmail(normalizedUsername),
      password,
    });

    if (error) {
      return {
        success: false,
        message: "Username atau password tidak sesuai.",
      };
    }

    try {
      const profile = await getProfile(data.user.id);

      setUser(profile);

      await logActivity(profile, "login");

      return {
        success: true,
        user: profile,
      };
    } catch (profileError) {
      console.error("Gagal memuat profil:", profileError.message);

      await supabase.auth.signOut();

      return {
        success: false,
        message: "Profil akun tidak ditemukan. Hubungi Admin.",
      };
    }
  };

  // Logout dari Supabase.
  const logout = async () => {
    if (user) {
      await logActivity(user, "logout");
    }

    const { error } = await supabase.auth.signOut();

    if (error) {
      return {
        success: false,
        message: "Gagal logout. Silakan coba kembali.",
      };
    }

    setUser(null);

    return { success: true };
  };

  // Memuat daftar profil untuk halaman Admin.
  useEffect(() => {
    let active = true;

    const loadUsers = async () => {
      if (user?.role !== "admin") {
        setUsers([]);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("id, name, username, role, parking_id")
        .order("name");

      if (error) {
        console.error("Gagal memuat daftar akun:", error.message);
        return;
      }

      if (active) {
        setUsers(data.map(mapProfile));
      }
    };

    loadUsers();

    return () => {
      active = false;
    };
  }, [user]);

  // Memperbarui daftar akun setelah operasi berhasil.
  const refreshUsers = async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, name, username, role, parking_id")
      .order("name");

    if (error) {
      console.error("Gagal memperbarui daftar akun:", error.message);

      return false;
    }

    setUsers(data.map(mapProfile));

    return true;
  };

  // Tambah dan edit akun petugas.
  const saveUser = async (values) => {
    const isEditing = Boolean(values.id);

    const { data, error } = await supabase.functions.invoke(
      "manage-users",
      {
        body: {
          action: isEditing ? "update" : "create",
          ...(isEditing && { id: values.id }),
          name: values.name,
          username: values.username,
          password: values.password ?? "",
          parkingId: Number(values.parkingId),
        },
      },
    );

    if (error) {
      console.error("Gagal menyimpan akun:", error.message);

      return {
        success: false,
        message: "Gagal menghubungi layanan pengelolaan akun.",
      };
    }

    if (!data?.success) {
      return {
        success: false,
        message: data?.message ?? "Gagal menyimpan akun petugas.",
      };
    }

    await refreshUsers();

    return {
      success: true,
      message: data.message,
    };
  };

  // Hapus akun petugas.
  const deleteUser = async (id) => {
    if (!id) {
      return {
        success: false,
        message: "Akun yang akan dihapus tidak valid.",
      };
    }

    const { data, error } = await supabase.functions.invoke(
      "manage-users",
      {
        body: {
          action: "delete",
          id,
        },
      },
    );

    if (error) {
      console.error("Gagal menghapus akun:", error);

      return {
        success: false,
        message: "Gagal menghubungi layanan pengelolaan akun.",
      };
    }

    if (!data?.success) {
      return {
        success: false,
        message: data?.message ?? "Gagal menghapus akun petugas.",
      };
    }

    const refreshed = await refreshUsers();

    if (!refreshed) {
      return {
        success: true,
        message: "Akun berhasil dihapus, tetapi daftar akun gagal diperbarui. Muat ulang halaman.",
      };
    }

    return {
      success: true,
      message: data.message,
    };
  };

  const value = {
    user,
    users,
    isAuthenticated: Boolean(user),
    loading,
    login,
    logout,
    saveUser,
    deleteUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  }

  return context;
}