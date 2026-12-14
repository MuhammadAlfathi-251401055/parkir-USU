// Hash kata sandi (PBKDF2-SHA256) lewat Web Crypto
const ITERATIONS = 150000;
const ITER_MAX = 1000000;
const hex = (bytes) =>
  [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");

export const HASH_REQUIRED =
  "Aplikasi membutuhkan HTTPS atau localhost untuk mengamankan password. Buka lewat alamat tersebut.";

// Web Crypto hanya ada di HTTPS atau localhost
export const canHash = () => Boolean(globalThis.crypto?.subtle);

async function derive(password, salt, iter) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: iter },
    key,
    256,
  );
  return hex(bits);
}

// Kredensial baru
export async function makeCredential(password) {
  if (typeof password !== "string") throw new Error("Password tidak valid.");
  if (!canHash()) throw new Error(HASH_REQUIRED);
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  return { salt, iter: ITERATIONS, hash: await derive(password, salt, ITERATIONS) };
}

const sameText = (a, b) => {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

// Verifikasi
export async function verifyPassword(account, password) {
  if (typeof password !== "string" || password.length > 128) return false;
  if (!account?.hash || typeof account.salt !== "string" || !canHash()) return false;
  const { iter } = account;
  if (!Number.isInteger(iter) || iter < 1 || iter > ITER_MAX) return false;
  try {
    return sameText(await derive(password, account.salt, iter), account.hash);
  } catch {
    return false;
  }
}
