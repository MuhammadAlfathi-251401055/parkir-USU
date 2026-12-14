import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { useParking } from "./ParkingContext";
import { cleanText, validateUser } from "../utils/validate";
import { load, useStored } from "../utils/store";
import { canHash, HASH_REQUIRED, makeCredential, verifyPassword } from "../utils/crypto";
import {
  ACCOUNTS_KEY,
  can,
  describePermissions,
  isSuper,
  migrateAccounts,
  parseAccounts,
  publicUser,
  readSession,
  sessionUser,
  updateAccounts,
  writeSession,
} from "../utils/accounts";
import { logActivity } from "../utils/activity";

const AuthContext = createContext(null);

const DENIED = { success: false, message: "Akses ditolak." };
const EXPIRED = { success: false, message: "Sesi berakhir. Silakan login ulang." };
const NOT_FOUND = { success: false, message: "Akun tidak ditemukan." };
const FULL = { success: false, message: "Penyimpanan penuh atau diblokir." };

// Pembatas percobaan login
const GUARD_KEY = "parking_login_guard";
const MAX_FAILS = 5;
const LOCK_MS = 30 * 1000;
const readGuard = () => {
  try {
    return JSON.parse(localStorage.getItem(GUARD_KEY)) ?? {};
  } catch {
    return {};
  }
};
const writeGuard = (guard) => {
  try {
    if (guard) localStorage.setItem(GUARD_KEY, JSON.stringify(guard));
    else localStorage.removeItem(GUARD_KEY);
  } catch {
    // pembatas tidak tersimpan
  }
};
const lockSeconds = () => {
  const left = (readGuard().until ?? 0) - Date.now();
  return left > 0 ? Math.ceil(left / 1000) : 0;
};
const noteFailure = () => {
  const { count = 0, until = 0 } = readGuard();
  const next = until > Date.now() ? count : count + 1;
  writeGuard(next >= MAX_FAILS ? { count: 0, until: Date.now() + LOCK_MS } : { count: next });
};

// Hak akses simpan akun
function authorize(actor, values, list) {
  if (!actor) return EXPIRED;
  if (values.id == null) {
    const allowed = can(actor, "create") && (isSuper(actor) || values.role === "officer");
    return allowed ? null : DENIED;
  }
  const target = list.find((item) => item.id === values.id);
  if (!target) return NOT_FOUND;
  return can(actor, "update", target) ? null : DENIED;
}

// Admin biasa tidak bisa mengubah hak aksesnya
const effectiveInput = (actor, values, list) => {
  const existing = list.find((item) => item.id === values.id);
  if (isSuper(actor) || existing?.role !== "admin") return values;
  const { name, username, password } = values;
  return { ...existing, name, username, password };
};

// Lepas petugas terhapus dari izin admin
const withoutOfficer = (account, id) => {
  const { officers, actions } = account.permissions ?? {};
  if (!Array.isArray(officers) || !officers.includes(id)) return account;
  const rest = officers.filter((item) => item !== id);
  return {
    ...account,
    permissions: {
      officers: rest,
      actions: rest.length ? actions : actions.filter((key) => key === "create"),
    },
  };
};

const roleName = ({ role, level }) =>
  role === "officer" ? "Petugas" : level === "super" ? "Super Admin" : "Admin";

// Simpan daftar akun
function storeAccounts(change) {
  try {
    return updateAccounts(change) ? null : FULL;
  } catch (error) {
    return { success: false, message: error.message };
  }
}

export function AuthProvider({ children }) {
  const { parkingList } = useParking();
  const rawUsers = useStored(ACCOUNTS_KEY, parseAccounts);
  const [session, setSession] = useState(readSession);

  const users = useMemo(() => rawUsers.map(publicUser), [rawUsers]);
  const user = session ? (users.find((item) => item.id === session.id) ?? null) : null;

  // Sesi berakhir otomatis
  useEffect(() => {
    if (!session) return;
    const timer = setTimeout(() => {
      logActivity(sessionUser(), "logout", "Sesi berakhir");
      writeSession(null);
      setSession(null);
    }, Math.max(0, session.exp - Date.now()));
    return () => clearTimeout(timer);
  }, [session]);

  // Proses login
  const login = async (username, password) => {
    if (!canHash()) return { success: false, message: HASH_REQUIRED };

    const wait = lockSeconds();
    if (wait) {
      return { success: false, message: `Terlalu banyak percobaan. Coba lagi dalam ${wait} detik.` };
    }

    const name = String(username ?? "").trim().toLowerCase();
    const find = () =>
      load(ACCOUNTS_KEY, parseAccounts).find((item) => item.username.toLowerCase() === name);

    let found = find();
    if (found && !found.hash) {
      await migrateAccounts();
      found = find();
      if (found && !found.hash) {
        return { success: false, message: "Akun ini belum bisa diamankan. Muat ulang halaman lalu coba lagi." };
      }
    }

    if (!found || !(await verifyPassword(found, password))) {
      noteFailure();
      logActivity(null, "login_failed", `Username: ${cleanText(username, 40)}`);
      return { success: false, message: "Username atau password tidak sesuai." };
    }

    writeGuard(null);
    setSession(writeSession(found.id));
    logActivity(publicUser(found), "login");
    return { success: true, user: publicUser(found) };
  };

  // Tambah dan ubah akun
  const saveUser = async (values) => {
    let actor = sessionUser();
    let list = load(ACCOUNTS_KEY, parseAccounts);
    const denied = authorize(actor, values, list);
    if (denied) return denied;

    const first = validateUser(effectiveInput(actor, values, list), list, parkingList);
    if (!first.data) return { success: false, message: first.message };

    let cred = null;
    if (first.password) {
      if (!canHash()) return { success: false, message: HASH_REQUIRED };
      try {
        cred = await makeCredential(first.password);
      } catch {
        return { success: false, message: "Password gagal diproses. Coba lagi." };
      }
    }

    // Periksa ulang setelah hashing
    actor = sessionUser();
    list = load(ACCOUNTS_KEY, parseAccounts);
    const stale = authorize(actor, values, list);
    if (stale) return stale;
    const { data, message } = validateUser(effectiveInput(actor, values, list), list, parkingList);
    if (!data) return { success: false, message };

    const before = list.find((item) => item.id === values.id);
    const permissionChanged =
      data.permissions &&
      JSON.stringify(data.permissions) !== JSON.stringify(before?.permissions);

    const id = before?.id ?? Date.now();
    const failed = storeAccounts((items) =>
      before
        ? items.map((item) =>
            item.id === id
              ? { ...(cred ? publicUser(item) : item), ...data, ...cred }
              : item,
          )
        : [...items, { id, ...data, ...cred }],
    );
    if (failed) return failed;

    logActivity(
      actor,
      before ? "user_edit" : "user_create",
      `${data.username} (${roleName(data)})${cred && before ? ", password diganti" : ""}`,
    );
    if (permissionChanged) {
      logActivity(actor, "permission", `${data.username}: ${describePermissions(data.permissions)}`);
    }

    const hidden = !before && !isSuper(actor) && !can(actor, "read", { id, ...data });
    return {
      success: true,
      message: hidden
        ? "Akun dibuat. Minta Super Admin memberi izin Lihat agar muncul di daftar Anda."
        : before
          ? "Perubahan disimpan."
          : "Akun dibuat.",
    };
  };

  // Hapus akun
  const deleteUser = (id) => {
    const actor = sessionUser();
    if (!actor) return EXPIRED;

    const list = load(ACCOUNTS_KEY, parseAccounts);
    const target = list.find((item) => item.id === id);
    if (!target) return NOT_FOUND;
    if (!can(actor, "delete", target)) {
      return { success: false, message: "Akun ini tidak bisa dihapus." };
    }

    const failed = storeAccounts((items) =>
      items.filter((item) => item.id !== id).map((item) => withoutOfficer(item, id)),
    );
    if (failed) return failed;
    logActivity(actor, "user_delete", `${target.username} (${roleName(target)})`);
    return { success: true };
  };

  // Proses logout
  const logout = () => {
    logActivity(sessionUser(), "logout");
    writeSession(null);
    setSession(null);
  };

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isSuperAdmin: isSuper(user),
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
