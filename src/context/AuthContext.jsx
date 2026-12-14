import { createContext, useContext, useState, useEffect } from "react";

import { userData } from "../data/userData";
import { useParking } from "./ParkingContext";
import { validateUser } from "../utils/validate";

const AuthContext = createContext(null);

// Baca penyimpanan
const read = (key, fallback, storage = localStorage) => {
  try {
    return JSON.parse(storage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

export function AuthProvider({ children }) {
  const { parkingList } = useParking();
  const [users, setUsers] = useState(() => read("parking_accounts", userData));
  const [sessionId, setSessionId] = useState(
    () => read("parking_user", null, sessionStorage)?.id ?? null,
  );

  const account = users.find((item) => item.id === sessionId);
  const user = account ? { ...account, password: undefined } : null;

  // Penyimpanan akun
  useEffect(() => {
    localStorage.setItem("parking_accounts", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (sessionId) {
      sessionStorage.setItem("parking_user", JSON.stringify({ id: sessionId }));
    } else {
      sessionStorage.removeItem("parking_user");
    }
  }, [sessionId]);

  // Sinkronisasi antar-tab
  useEffect(() => {
    const sync = () => {
      setUsers(read("parking_accounts", userData));
    };

    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  // Proses login
  const login = (username, password, role) => {
    const found = users.find(
      (item) =>
        item.username === username &&
        item.password === password &&
        item.role === role,
    );

    if (!found) {
      return {
        success: false,
        message: "Username atau password tidak sesuai.",
      };
    }

    setSessionId(found.id);

    return { success: true, user: { ...found, password: undefined } };
  };

  // Tambah dan ubah akun
  const saveUser = (values) => {
    if (user?.role !== "admin")
      return { success: false, message: "Akses ditolak." };

    const { data, message } = validateUser(values, users, parkingList);
    if (!data) return { success: false, message };

    setUsers((current) =>
      values.id
        ? current.map((item) =>
            item.id === values.id ? { id: item.id, ...data } : item,
          )
        : [...current, { id: Date.now(), ...data }],
    );

    return { success: true };
  };

  // Hapus akun
  const deleteUser = (id) => {
    if (user?.role !== "admin" || id === sessionId) {
      return { success: false, message: "Akun ini tidak bisa dihapus." };
    }

    setUsers((current) => current.filter((item) => item.id !== id));
    return { success: true };
  };

  // Proses logout
  const logout = () => {
    setSessionId(null);
  };

  const value = {
    user,
    isAuthenticated: Boolean(user),
    login,
    logout,
    users,
    saveUser,
    deleteUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Hook autentikasi
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  }

  return context;
}
