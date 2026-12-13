import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import { authenticateUser } from "../data/userData";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("parking_user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      localStorage.removeItem("parking_user");
      return null;
    }
  });

  // Menyimpan sesi pengguna
  useEffect(() => {
    if (user) {
      localStorage.setItem("parking_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("parking_user");
    }
  }, [user]);

  // Proses login
  const login = (username, password, role) => {
    const authenticatedUser = authenticateUser(
      username,
      password,
      role
    );

    if (!authenticatedUser) {
      return {
        success: false,
        message: "Username atau password tidak sesuai.",
      };
    }

    setUser(authenticatedUser);

    return {
      success: true,
      user: authenticatedUser,
    };
  };

  // Proses logout
  const logout = () => {
    setUser(null);
  };

  const value = {
    user,
    isAuthenticated: Boolean(user),
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook untuk mengakses autentikasi
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth harus digunakan di dalam AuthProvider."
    );
  }

  return context;
}