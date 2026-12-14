// Uji akun dan otorisasi (tanpa browser): node scripts/uji-final.mjs
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

// Penyimpanan palsu
const makeStorage = () => {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => void map.set(k, String(v)),
    removeItem: (k) => void map.delete(k),
    clear: () => map.clear(),
    entries: () => [...map],
    dump: () => [...map.values()].join("\n"),
  };
};
globalThis.localStorage = makeStorage();
globalThis.sessionStorage = makeStorage();
globalThis.window = { addEventListener() {} };

const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const load = (path) => vite.ssrLoadModule(path);
const results = [];
const test = async (name, fn) => {
  try {
    await fn();
    results.push(["OK ", name]);
  } catch (error) {
    results.push(["GAGAL", `${name}: ${error.message}`]);
  }
};

// Muat ulang semua modul
async function boot() {
  vite.moduleGraph.invalidateAll();
  const m = {};
  m.store = await load("/src/utils/store.js");
  m.accounts = await load("/src/utils/accounts.js");
  m.crypto = await load("/src/utils/crypto.js");
  m.parking = await load("/src/context/ParkingContext.jsx");
  m.auth = await load("/src/context/AuthContext.jsx");
  return m;
}

// Ambil fungsi dari provider
function capture(m) {
  const out = {};
  const Probe = () => {
    out.parking = m.parking.useParking();
    out.auth = m.auth.useAuth();
    return null;
  };
  renderToStaticMarkup(
    createElement(m.parking.ParkingProvider, null, createElement(m.auth.AuthProvider, null, createElement(Probe))),
  );
  return out;
}

let seed;
async function reset(entries = seed) {
  localStorage.clear();
  sessionStorage.clear();
  for (const [key, value] of entries ?? []) localStorage.setItem(key, value);
  return boot();
}

const noSubtle = async (fn) => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "crypto");
  Object.defineProperty(globalThis, "crypto", {
    configurable: true,
    value: { getRandomValues: (array) => webcrypto.getRandomValues(array) },
  });
  try {
    return await fn();
  } finally {
    Object.defineProperty(globalThis, "crypto", original);
  }
};

const refused = (result) => result === false || result?.success === false;
const everyRefused = (results) => results.forEach((result) => assert.ok(refused(result), JSON.stringify(result)));
const snapshot = () => JSON.stringify(localStorage.entries());
const stored = (key) => JSON.parse(localStorage.getItem(key) ?? "[]");
const status = { carStatus: "available", motorcycleStatus: "full", carCount: "", motorCount: "", statusNote: "" };
const point = { lat: 3.56, lng: 98.65 };
const photo = "data:image/png;base64,AAAA";
const legacy = [
  { id: 1, name: "Administrator", username: "admin", password: "admin123", role: "admin" },
  { id: 2, name: "Petugas 1", username: "petugas1", password: "petugas123", role: "officer", parkingId: 1 },
];

let m = await boot();
await m.accounts.migrateAccounts();
seed = localStorage.entries();

// Kata sandi
await test("hash: tanpa Web Crypto, kredensial tidak dibuat dan tidak ada teks biasa", async () => {
  m = await reset();
  await noSubtle(async () => {
    assert.equal(m.crypto.canHash(), false);
    await assert.rejects(m.crypto.makeCredential("rahasia1"), /HTTPS/);
  });
  assert.equal((await m.crypto.makeCredential("rahasia1")).password, undefined);
});

await test("hash: akun teks biasa atau hash rusak tidak pernah cocok", async () => {
  m = await reset();
  const cred = await m.crypto.makeCredential("rahasia1");
  assert.equal(await m.crypto.verifyPassword({ password: "rahasia1" }, "rahasia1"), false);
  assert.equal(await m.crypto.verifyPassword({ ...cred, iter: 5e9 }, "rahasia1"), false);
  assert.equal(await m.crypto.verifyPassword({ ...cred, iter: 0 }, "rahasia1"), false);
  assert.equal(await m.crypto.verifyPassword({ hash: cred.hash, iter: cred.iter }, "rahasia1"), false);
  assert.equal(await m.crypto.verifyPassword(cred, "rahasia1"), true);
  await noSubtle(async () => assert.equal(await m.crypto.verifyPassword(cred, "rahasia1"), false));
});

await test("tanpa Web Crypto: login ditolak dengan pesan HTTPS dan tanpa sesi", async () => {
  m = await reset();
  const { auth } = capture(m);
  const result = await noSubtle(() => auth.login("admin", "admin123"));
  assert.equal(result.success, false);
  assert.match(result.message, /HTTPS/);
  assert.equal(sessionStorage.getItem("parking_user"), null);
  assert.equal(localStorage.getItem("parking_login_guard"), null);
});

await test("tanpa Web Crypto: buat akun dan ganti password ditolak, penyimpanan utuh", async () => {
  m = await reset();
  m.accounts.writeSession(1);
  const { auth } = capture(m);
  const before = snapshot();
  const created = { name: "Baru", username: "baru1", password: "rahasia9", role: "officer", parkingId: 1 };
  const changed = { id: 2, name: "Petugas 1", username: "petugas1", password: "gantibaru", role: "officer", parkingId: 1 };
  await noSubtle(async () => {
    for (const values of [created, changed]) {
      const result = await auth.saveUser(values);
      assert.equal(result.success, false);
      assert.match(result.message, /HTTPS/);
    }
  });
  assert.equal(snapshot(), before);
  assert.ok(!localStorage.dump().includes("rahasia9") && !localStorage.dump().includes("gantibaru"));
});

await test("tanpa Web Crypto: migrasi tidak menulis apa pun dan akun lama utuh", async () => {
  m = await reset([["parking_accounts", JSON.stringify(legacy)]]);
  const before = snapshot();
  await noSubtle(() => m.accounts.migrateAccounts());
  assert.equal(snapshot(), before);
  assert.deepEqual(stored("parking_accounts"), legacy);
});

await test("penyimpanan akun menolak password teks biasa", async () => {
  m = await reset();
  const before = snapshot();
  assert.throws(
    () => m.accounts.updateAccounts((list) => [...list, { id: 99, name: "X", username: "x99", role: "officer", parkingId: 1, password: "polos" }]),
    /belum diamankan/,
  );
  assert.equal(snapshot(), before);

  m = await reset([["parking_accounts", JSON.stringify(legacy)]]);
  m.accounts.writeSession(1);
  const { auth } = capture(m);
  const edit = await auth.saveUser({ id: 2, name: "Ganti Nama", username: "petugas1", password: "", role: "officer", parkingId: 1 });
  assert.equal(edit.success, false);
  assert.deepEqual(stored("parking_accounts"), legacy);
});

await test("migrasi saat login: akun lama diamankan, data akun tidak berubah", async () => {
  m = await reset([["parking_accounts", JSON.stringify(legacy)]]);
  const { auth } = capture(m);
  assert.equal((await auth.login("admin", "salah")).success, false);
  assert.equal((await auth.login("admin", "admin123")).success, true);
  const list = stored("parking_accounts");
  assert.ok(!localStorage.dump().includes("admin123") && !localStorage.dump().includes("petugas123"));
  assert.ok(list.every((a) => a.hash && a.salt && a.iter && !("password" in a)));
  assert.deepEqual(
    list.map(({ id, name, username, role, parkingId }) => ({ id, name, username, role, parkingId })),
    legacy.map(({ id, name, username, role, parkingId }) => ({ id, name, username, role, parkingId })),
  );
  assert.equal(list[0].level, "super");
  assert.equal((await auth.login("petugas1", "petugas123")).success, true);
});

await test("migrasi: field password bukan teks dibuang tanpa menghapus hash", async () => {
  const cred = await m.crypto.makeCredential("abc12345");
  m = await reset([["parking_accounts", JSON.stringify([{ id: 1, name: "A", username: "admin", role: "admin", level: "super", password: null, ...cred }])]]);
  await m.accounts.migrateAccounts();
  const [account] = stored("parking_accounts");
  assert.equal("password" in account, false);
  assert.equal(account.hash, cred.hash);
  assert.equal(await m.crypto.verifyPassword(account, "abc12345"), true);
});

// Otorisasi lapisan data
const operations = (m) => {
  const { parking, auth } = capture(m);
  return [
    parking.updateParkingStatus(1, status),
    parking.updateParkingPhoto(1, photo),
    parking.saveParking({ name: "Baru", location: point }),
    parking.deleteParking(1),
    parking.resetParkingData(),
    parking.startGraduationSession(),
    parking.endGraduationSession(),
    auth.deleteUser(2),
  ];
};

await test("tanpa sesi: semua operasi ubah data ditolak dan penyimpanan utuh", async () => {
  m = await reset();
  const before = snapshot();
  everyRefused(operations(m));
  everyRefused([await capture(m).auth.saveUser({ name: "X", username: "xx1", password: "rahasia1", role: "officer", parkingId: 1 })]);
  assert.equal(snapshot(), before);
});

await test("sesi kedaluwarsa atau akun sudah dihapus: operasi ditolak", async () => {
  m = await reset();
  m.accounts.writeSession(1);
  sessionStorage.setItem("parking_user", JSON.stringify({ id: 1, exp: Date.now() - 1 }));
  let before = snapshot();
  const expired = operations(m);
  everyRefused(expired);
  assert.match(expired[4].message, /Sesi berakhir/);
  assert.equal(snapshot(), before);

  m.accounts.writeSession(999);
  before = snapshot();
  everyRefused(operations(m));
  assert.equal(snapshot(), before);
});

await test("sesi habis saat hashing berjalan: simpan akun ditolak", async () => {
  m = await reset();
  m.accounts.writeSession(1);
  const { auth } = capture(m);
  const pending = auth.saveUser({ name: "Baru", username: "baru2", password: "rahasia1", role: "officer", parkingId: 1 });
  sessionStorage.removeItem("parking_user");
  const result = await pending;
  assert.equal(result.success, false);
  assert.ok(!stored("parking_accounts").some((a) => a.username === "baru2"));
});

await test("petugas: hanya lokasi tugasnya, tidak bisa fungsi admin", async () => {
  m = await reset();
  m.accounts.writeSession(2);
  const { parking, auth } = capture(m);
  assert.equal(parking.updateParkingStatus(1, status).success, true);
  const other = parking.updateParkingStatus(2, status);
  assert.equal(other.success, false);
  assert.match(other.message, /lokasi tugas/);
  assert.equal(parking.updateParkingPhoto(1, photo).success, true);
  const before = snapshot();
  everyRefused([
    parking.updateParkingPhoto(2, photo),
    parking.saveParking({ name: "Baru", location: point }),
    parking.saveParking({ id: 1, name: "Diganti", location: point }),
    parking.deleteParking(1),
    parking.resetParkingData(),
    parking.startGraduationSession(),
    parking.endGraduationSession(),
    auth.deleteUser(3),
    await auth.saveUser({ id: 2, name: "Petugas 1", username: "petugas1", password: "", role: "admin", level: "super" }),
    await auth.saveUser({ name: "Baru", username: "baru3", password: "rahasia1", role: "officer", parkingId: 1 }),
  ]);
  assert.equal(snapshot(), before);
  assert.notEqual(stored("parking_data_v2").find((p) => p.id === 2).officer, "Petugas 1");
});

await test("petugas tidak bisa mengubah status setelah sesi wisuda diakhiri", async () => {
  m = await reset();
  m.accounts.writeSession(1);
  assert.equal(capture(m).parking.endGraduationSession().success, true);
  m.accounts.writeSession(2);
  const result = capture(m).parking.updateParkingStatus(1, status);
  assert.equal(result.success, false);
  assert.match(result.message, /wisuda/);
});

const account = (name) => stored("parking_accounts").find((a) => a.username === name);
const newAdmin = (username, permissions) => ({ name: username, username, password: "rahasia2", role: "admin", permissions });
const officer = (id, extra) => ({ id, name: `Petugas ${id - 1}`, username: `petugas${id - 1}`, password: "", parkingId: id - 1, ...extra });
const all = ["create", "read", "update", "delete"];

// Buat admin sebagai Super Admin lalu masuk sebagai admin itu
async function asAdmin(permissions) {
  m = await reset();
  m.accounts.writeSession(1);
  assert.equal((await capture(m).auth.saveUser(newAdmin("admin2", permissions))).success, true);
  assert.equal((await capture(m).auth.saveUser(newAdmin("admin3"))).success, true);
  const { id } = account("admin2");
  m.accounts.writeSession(id);
  return { id, ...capture(m) };
}

await test("Super Admin hanya satu: tidak bisa dibuat, dinaikkan, atau dihapus", async () => {
  m = await reset();
  m.accounts.writeSession(1);
  await capture(m).auth.saveUser({ ...newAdmin("admin2"), level: "super" });
  const { id } = account("admin2");
  assert.equal(account("admin2").level, "standard");
  await capture(m).auth.saveUser({ id, name: "x", username: "admin2", password: "", level: "super" });
  assert.equal(account("admin2").level, "standard");
  await capture(m).auth.saveUser({ id: 1, name: "Bos", username: "admin", password: "", level: "standard" });
  assert.equal(account("admin").level, "super");
  assert.equal(account("admin").name, "Bos");
  everyRefused([capture(m).auth.deleteUser(1)]);
});

await test("data lama dengan banyak Super Admin dirapikan jadi satu", async () => {
  const list = [
    { id: 1, name: "A", username: "admin", role: "admin", level: "super" },
    { id: 50, name: "B", username: "admin2", role: "admin", level: "super" },
    { id: 60, name: "C", username: "admin3", role: "admin", level: "standard", canManageAccounts: true },
  ];
  m = await reset([["parking_accounts", JSON.stringify(list)]]);
  const [a, b, c] = m.accounts.parseAccounts(localStorage.getItem("parking_accounts"));
  assert.deepEqual([a.level, b.level], ["super", "standard"]);
  assert.deepEqual(b.permissions, { actions: [], officers: [] });
  assert.deepEqual(c.permissions, { actions: all, officers: "all" });
});

await test("admin tanpa izin: hanya akun sendiri", async () => {
  const { id, auth, parking } = await asAdmin();
  const before = snapshot();
  everyRefused([
    parking.resetParkingData(),
    parking.endGraduationSession(),
    await auth.saveUser(officer(2)),
    await auth.saveUser({ name: "Baru", username: "petugas9", password: "rahasia1", role: "officer", parkingId: 1 }),
    await auth.saveUser(newAdmin("admin4")),
    auth.deleteUser(2),
    auth.deleteUser(id),
    auth.deleteUser(1),
  ]);
  assert.equal(snapshot(), before);
  const own = await auth.saveUser({ id, name: "Nama Baru", username: "admin2", password: "", level: "super", permissions: { actions: all, officers: "all" } });
  assert.equal(own.success, true);
  assert.equal(account("admin2").name, "Nama Baru");
  assert.equal(account("admin2").level, "standard");
  assert.deepEqual(account("admin2").permissions.actions, []);
});

await test("admin berizin penuh tetap tidak bisa menyentuh Super Admin dan admin lain", async () => {
  const { auth } = await asAdmin({ actions: all, officers: "all" });
  const other = account("admin3").id;
  const before = snapshot();
  everyRefused([
    await auth.saveUser({ id: 1, name: "Diganti", username: "admin", password: "gantibaru" }),
    await auth.saveUser({ id: other, name: "Diganti", username: "admin3", password: "gantibaru" }),
    await auth.saveUser(newAdmin("admin4")),
    auth.deleteUser(1),
    auth.deleteUser(other),
  ]);
  assert.equal(snapshot(), before);
  assert.equal((await auth.saveUser(officer(2, { name: "Ganti" }))).success, true);
  assert.equal(auth.deleteUser(3).success, true);
});

await test("izin terbatas: hanya aksi dan petugas yang dipilih", async () => {
  const { auth } = await asAdmin({ actions: ["update"], officers: [2] });
  assert.deepEqual(account("admin2").permissions.actions, ["read", "update"]);
  assert.equal((await auth.saveUser(officer(2, { name: "Ganti" }))).success, true);
  const before = snapshot();
  everyRefused([
    await auth.saveUser(officer(3, { name: "Ganti" })),
    auth.deleteUser(2),
    await auth.saveUser({ name: "Baru", username: "petugas9", password: "rahasia1", role: "officer", parkingId: 1 }),
  ]);
  assert.equal(snapshot(), before);
});

await test("izin buat saja: bisa membuat petugas, bukan admin", async () => {
  const { auth } = await asAdmin({ actions: ["create"] });
  const made = await auth.saveUser({ name: "Baru", username: "petugas9", password: "rahasia1", role: "officer", parkingId: 1 });
  assert.equal(made.success, true);
  assert.match(made.message, /izin Lihat/);
  everyRefused([await auth.saveUser(newAdmin("admin4")), auth.deleteUser(account("petugas9").id)]);
});

await test("izin tanpa petugas ditolak, petugas terhapus dilepas dari izin", async () => {
  m = await reset();
  m.accounts.writeSession(1);
  everyRefused([await capture(m).auth.saveUser(newAdmin("admin2", { actions: ["read"], officers: [] }))]);
  await capture(m).auth.saveUser(newAdmin("admin2", { actions: ["create", "delete"], officers: [2] }));
  assert.equal(capture(m).auth.deleteUser(2).success, true);
  assert.deepEqual(account("admin2").permissions, { actions: ["create"], officers: [] });
});

await vite.close();
for (const [state, text] of results) console.log(state, text);
console.log(`\n${results.filter(([s]) => s === "OK ").length}/${results.length} uji lulus`);
process.exit(results.some(([s]) => s === "GAGAL") ? 1 : 0);
