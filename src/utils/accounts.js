import { jsonList, load, update } from "./store";
import { makeCredential } from "./crypto";
import { userData } from "../data/userData";

export const ACCOUNTS_KEY = "parking_accounts";
const SESSION_KEY = "parking_user";
export const SESSION_MS = 8 * 60 * 60 * 1000;

const isAccount = (item) =>
  Boolean(item) &&
  item.id != null &&
  typeof item.username === "string" &&
  typeof item.name === "string" &&
  ["admin", "officer"].includes(item.role);

// Normalisasi akun lama agar tidak menyimpan atribut level dan permission.
const normalizeAccounts = (list) =>
  list.map((account) => {
    if (account.role !== "admin") return account;

    const rest = { ...account };

    delete rest.level;
    delete rest.permissions;
    delete rest.canManageAccounts;

    return { ...rest, role: "admin" };
  });

const parseList = jsonList(() => userData, isAccount);

export const parseAccounts = (raw, drop) =>
  normalizeAccounts(parseList(raw, drop));

// Pemeriksaan role Admin.
export const isAdmin = (user) => user?.role === "admin";

// Hak akses pengelolaan akun.
// Admin dapat mengelola seluruh akun Petugas.
// Admin hanya dapat mengubah akun Admin miliknya sendiri.
export function can(actor, action, target) {
  if (!actor || actor.role !== "admin") return false;

  if (action === "create") return true;
  if (!target) return false;

  if (target.role === "admin") {
    return target.id === actor.id && action === "update";
  }

  return (
    target.role === "officer" &&
    ["read", "update", "delete"].includes(action)
  );
}

// Tolak kata sandi teks biasa.
export const UNSAFE_ACCOUNTS =
  "Ada akun yang belum diamankan, jadi perubahan ditolak. Muat ulang halaman lalu coba lagi.";

export const hasPlainPassword = (list) =>
  list.some((item) => "password" in item);

export function updateAccounts(change) {
  return update(ACCOUNTS_KEY, parseAccounts, (list) => {
    const next = change(list);

    if (next !== list && hasPlainPassword(next)) {
      throw new Error(UNSAFE_ACCOUNTS);
    }

    return next;
  });
}

// Data akun tanpa rahasia.
export const publicUser = (account) => {
  if (!account) return null;

  const rest = { ...account };

  delete rest.password;
  delete rest.salt;
  delete rest.hash;
  delete rest.iter;

  return rest;
};

// Sesi login.
export function readSession() {
  try {
    const data = JSON.parse(sessionStorage.getItem(SESSION_KEY));
    return data?.exp > Date.now() ? data : null;
  } catch {
    return null;
  }
}

export function writeSession(id) {
  const data =
    id == null
      ? null
      : { id, exp: Date.now() + SESSION_MS };

  try {
    if (data) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
    } else {
      sessionStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Sesi tetap berlaku di memori.
  }

  return data;
}

// Akun yang sedang login.
export function sessionUser() {
  const session = readSession();
  const account =
    session &&
    load(ACCOUNTS_KEY, parseAccounts).find(
      (a) => a.id === session.id,
    );

  return publicUser(account);
}

// Migrasi kata sandi lama ke hash.
export async function migrateAccounts() {
  try {
    const plain = load(ACCOUNTS_KEY, parseAccounts).filter(
      (a) => typeof a.password === "string",
    );

    const creds = new Map(
      await Promise.all(
        plain.map(async (a) => [
          a.id,
          {
            from: a.password,
            cred: await makeCredential(a.password),
          },
        ]),
      ),
    );

    updateAccounts((list) =>
      list.map((a) => {
        if (!("password" in a)) return a;

        const found = creds.get(a.id);

        if (!found) {
          const rest = { ...a };
          delete rest.password;
          return rest;
        }

        if (a.password !== found.from) return a;

        return { ...publicUser(a), ...found.cred };
      }),
    );
  } catch {
    // Akun lama dibiarkan utuh jika migrasi gagal.
  }
}