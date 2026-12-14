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

export const ACTIONS = [
  ["create", "Buat"],
  ["read", "Lihat"],
  ["update", "Ubah"],
  ["delete", "Hapus"],
];

// Izin admin atas akun petugas
export function cleanPermissions(value) {
  const picked = new Set(value?.actions);
  if (picked.has("update") || picked.has("delete")) picked.add("read");
  const officers = value?.officers;

  return {
    actions: ACTIONS.map(([key]) => key).filter((key) => picked.has(key)),
    officers:
      officers === "all" ? "all" : Array.isArray(officers) ? [...officers].sort((a, b) => a - b) : [],
  };
}

export function describePermissions(value) {
  const { actions, officers } = cleanPermissions(value);
  if (!actions.length) return "Tanpa izin akun petugas";

  const names = ACTIONS.filter(([key]) => actions.includes(key)).map(([, label]) => label);
  if (actions.every((key) => key === "create")) return names.join(", ");

  const scope = officers === "all" ? "semua petugas" : `${officers.length} petugas`;
  return `${names.join(", ")} · ${scope}`;
}

// Super Admin hanya satu: yang paling awal dibuat
function withLevels(list) {
  const admins = list.filter((a) => a.role === "admin");
  const supers = admins.filter((a) => a.level === "super");
  const [owner] = [...(supers.length ? supers : admins)].sort((a, b) => a.id - b.id);

  return list.map((account) => {
    if (account.role !== "admin") return account;
    const { canManageAccounts, permissions, ...rest } = account;
    if (account === owner) return { ...rest, level: "super" };

    const legacy = canManageAccounts && { actions: ACTIONS.map(([key]) => key), officers: "all" };
    return { ...rest, level: "standard", permissions: cleanPermissions(permissions ?? legacy) };
  });
}

const parseList = jsonList(() => userData, isAccount);
export const parseAccounts = (raw, drop) => withLevels(parseList(raw, drop));

// Tolak kata sandi teks biasa
export const UNSAFE_ACCOUNTS =
  "Ada akun yang belum diamankan, jadi perubahan ditolak. Muat ulang halaman lalu coba lagi.";
export const hasPlainPassword = (list) => list.some((item) => "password" in item);

export function updateAccounts(change) {
  return update(ACCOUNTS_KEY, parseAccounts, (list) => {
    const next = change(list);
    if (next !== list && hasPlainPassword(next)) throw new Error(UNSAFE_ACCOUNTS);
    return next;
  });
}

// Data akun tanpa rahasia
export const publicUser = (account) => {
  if (!account) return null;
  const { password, salt, hash, iter, ...rest } = account; // eslint-disable-line no-unused-vars
  return rest;
};

export const isSuper = (user) => user?.role === "admin" && user.level === "super";
export const isAdmin = (user) => user?.role === "admin";

// Hak akses akun
export function can(actor, action, target) {
  if (isSuper(actor)) return action !== "delete" || !isSuper(target);
  if (!isAdmin(actor)) return false;

  const { actions, officers } = cleanPermissions(actor.permissions);
  if (action === "create") return actions.includes("create");
  if (target.id === actor.id) return action !== "delete";

  return (
    target.role === "officer" &&
    actions.includes(action) &&
    (officers === "all" || officers.includes(target.id))
  );
}

// Sesi login
export function readSession() {
  try {
    const data = JSON.parse(sessionStorage.getItem(SESSION_KEY));
    return data?.exp > Date.now() ? data : null;
  } catch {
    return null;
  }
}

export function writeSession(id) {
  const data = id == null ? null : { id, exp: Date.now() + SESSION_MS };
  try {
    if (data) sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // sesi tetap berlaku di memori
  }
  return data;
}

// Akun yang sedang login
export function sessionUser() {
  const session = readSession();
  const account = session && load(ACCOUNTS_KEY, parseAccounts).find((a) => a.id === session.id);
  return publicUser(account);
}

// Migrasi kata sandi lama ke hash
export async function migrateAccounts() {
  try {
    const plain = load(ACCOUNTS_KEY, parseAccounts).filter(
      (a) => typeof a.password === "string",
    );
    const creds = new Map(
      await Promise.all(
        plain.map(async (a) => [a.id, { from: a.password, cred: await makeCredential(a.password) }]),
      ),
    );
    updateAccounts((list) =>
      list.map((a) => {
        if (!("password" in a)) return a;
        const found = creds.get(a.id);
        if (!found) {
          const { password, ...rest } = a; // eslint-disable-line no-unused-vars
          return rest;
        }
        if (a.password !== found.from) return a;
        return { ...publicUser(a), ...found.cred };
      }),
    );
  } catch {
    // akun lama dibiarkan utuh
  }
}
