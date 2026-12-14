// Uji logika tahap 2 (tanpa browser): node scripts/uji-tahap2.mjs
import assert from "node:assert/strict";
import { createServer } from "vite";

// Penyimpanan palsu dengan batas ukuran untuk menguji "penyimpanan penuh"
const makeStorage = () => {
  const map = new Map();
  const api = {
    quota: Infinity,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem(k, v) {
      const size = [...map].reduce((n, [key, val]) => n + (key === k ? 0 : key.length + val.length), 0);
      if (size + k.length + String(v).length > api.quota) throw new Error("QuotaExceededError");
      map.set(k, String(v));
    },
    removeItem: (k) => map.delete(k),
    clear: () => map.clear(),
    dump: () => [...map.values()].join("\n"),
  };
  return api;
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

const store = await load("/src/utils/store.js");
const accounts = await load("/src/utils/accounts.js");
const crypto = await load("/src/utils/crypto.js");
const validate = await load("/src/utils/validate.js");
const consent = await load("/src/hooks/useConsent.js");
const activity = await load("/src/utils/activity.js");
const { recommend } = await load("/src/utils/recommend.js");

await test("hash: salt unik, verifikasi benar dan salah", async () => {
  const a = await crypto.makeCredential("rahasia1");
  const b = await crypto.makeCredential("rahasia1");
  assert.notEqual(a.salt, b.salt);
  assert.notEqual(a.hash, b.hash);
  assert.equal(await crypto.verifyPassword(a, "rahasia1"), true);
  assert.equal(await crypto.verifyPassword(a, "salah"), false);
  assert.equal(await crypto.verifyPassword(a, "x".repeat(500)), false);
});

await test("migrasi akun lama: tingkat, hash, tanpa teks biasa", async () => {
  localStorage.setItem(
    "parking_accounts",
    JSON.stringify([
      { id: 1, name: "A", username: "admin", password: "admin123", role: "admin" },
      { id: 7, name: "B", username: "admin2", password: "rahasia2", role: "admin" },
      { id: 2, name: "P", username: "petugas1", password: "petugas123", role: "officer", parkingId: 1 },
    ]),
  );
  await accounts.migrateAccounts();
  const list = store.load(accounts.ACCOUNTS_KEY, accounts.parseAccounts);
  assert.equal(list[0].level, "super");
  assert.equal(list[1].level, "standard");
  assert.ok(list.every((a) => a.hash && a.salt && a.password === undefined));
  assert.ok(!localStorage.dump().includes("admin123"));
  assert.ok(!localStorage.dump().includes("petugas123"));
  assert.equal(await crypto.verifyPassword(list[0], "admin123"), true);
  assert.equal(JSON.stringify(accounts.publicUser(list[0])).includes("hash"), false);
});

await test("hak akses akun", () => {
  const sup = { id: 1, role: "admin", level: "super" };
  const adm = { id: 7, role: "admin", level: "standard" };
  const off = { id: 2, role: "officer" };
  const granted = { ...adm, permissions: { actions: ["update"], officers: [2] } };
  assert.equal(accounts.can(sup, "update", adm), true);
  assert.equal(accounts.can(sup, "delete", sup), false);
  assert.equal(accounts.can(adm, "update", adm), true);
  assert.equal(accounts.can(adm, "delete", adm), false);
  assert.equal(accounts.can(adm, "read", off), false);
  assert.equal(accounts.can(adm, "create"), false);
  assert.equal(accounts.can(granted, "read", off), true);
  assert.equal(accounts.can(granted, "update", off), true);
  assert.equal(accounts.can(granted, "delete", off), false);
  assert.equal(accounts.can(granted, "update", { id: 3, role: "officer" }), false);
  assert.equal(accounts.can(granted, "read", sup), false);
  assert.equal(accounts.can(granted, "read", { id: 8, role: "admin", level: "standard" }), false);
  assert.equal(accounts.can(off, "update", off), false);
});

await test("waktu: teks lama terbaca, usia pembaruan akurat", async () => {
  const time = await load("/src/utils/time.js");
  const at = Date.parse("2026-12-14T05:30:00.000Z");
  assert.equal(time.toTime("14 Desember 2026 pukul 05.30"), Date.parse("2026-12-13T22:30:00.000Z"));
  assert.equal(time.toTime("14 Desember 2026, pukul 12.30 WIB"), at);
  assert.ok(Number.isNaN(time.toTime("Belum diperbarui")));
  assert.equal(time.formatDateTime("14 Desember 2026 pukul 12.30"), "14 Desember 2026, pukul 12.30 WIB");
  const iso = new Date(at).toISOString();
  const age = (ms) => time.ageText(iso, at + ms);
  assert.equal(age(20 * 1000), "Baru diperbarui");
  assert.equal(age(60 * 1000), "1 menit lalu");
  assert.equal(age(59 * 60 * 1000), "59 menit lalu");
  assert.equal(age(3 * 3600 * 1000), "3 jam lalu");
  assert.equal(age(2 * 86400 * 1000), "2 hari lalu");
  assert.equal(time.ageText("rusak", at), "Usia data tidak diketahui");
  assert.equal(time.freshness(iso, at + 10 * 60 * 1000), "fresh");
  assert.equal(time.freshness(iso, at + 40 * 60 * 1000), "old");
});

await test("sesi: berlaku, kedaluwarsa, logout", () => {
  accounts.writeSession(1);
  assert.equal(accounts.sessionUser().username, "admin");
  assert.equal(accounts.sessionUser().hash, undefined);
  assert.ok(!sessionStorage.dump().includes("admin123"));
  sessionStorage.setItem("parking_user", JSON.stringify({ id: 1, exp: Date.now() - 1 }));
  assert.equal(accounts.sessionUser(), null);
  accounts.writeSession(1);
  accounts.writeSession(null);
  assert.equal(accounts.sessionUser(), null);
  accounts.writeSession(999);
  assert.equal(accounts.sessionUser(), null);
  accounts.writeSession(null);
});

await test("validasi akun", () => {
  const users = store.load(accounts.ACCOUNTS_KEY, accounts.parseAccounts);
  const parking = [{ id: 1 }];
  const v = (values) => validate.validateUser(values, users, parking);
  assert.match(v({ name: "", username: "x" }).message, /wajib/);
  assert.match(v({ name: "N", username: "a b", password: "123456", role: "officer", parkingId: 1 }).message, /Username/);
  assert.match(v({ name: "N", username: "ADMIN", password: "123456", role: "admin" }).message, /sudah dipakai/);
  assert.match(v({ name: "N", username: "baru1", password: "123", role: "admin" }).message, /Password/);
  assert.match(v({ name: "N", username: "baru1", password: "123456", role: "officer" }).message, /Lokasi tugas/);
  const ok = v({ name: "N", username: "baru1", password: "123456", role: "officer", parkingId: 1 });
  assert.equal(ok.data.password, undefined);
  assert.equal(ok.password, "123456");
  assert.equal(v({ id: 2, name: "P", username: "petugas1", password: "", role: "officer", parkingId: 1 }).data.username, "petugas1");
});

await test("validasi lokasi, status, dan teks berbahaya", () => {
  const good = { name: "<b>Lokasi</b>", location: { lat: 3.56, lng: 98.65 }, notes: "", photo: "" };
  assert.equal(validate.validateParking(good, []).data.name, "<b>Lokasi</b>"); // disimpan sebagai teks, React meng-escape
  assert.match(validate.validateParking({ ...good, location: { lat: 91, lng: 0 } }, []).message, /titik/);
  assert.match(validate.validateParking({ ...good, name: " " }, []).message, /wajib/);
  assert.match(validate.validateParking({ ...good, photo: "javascript:alert(1)" }, []).message, /foto/);
  assert.match(validate.validateParking({ ...good, name: "x".repeat(81) }, []).message, /80/);
  assert.equal(validate.validateParking({ ...good, photo: "data:image/jpeg;base64,AAAA" }, []).data.photo, "data:image/jpeg;base64,AAAA");
  const status = (extra) => validate.validateStatus({ carStatus: "empty", motorcycleStatus: "full", ...extra });
  assert.ok(status({ carCount: "10" }).data);
  assert.match(status({ carCount: "-1" }).message, /angka bulat/);
  assert.match(status({ carCount: "1.5" }).message, /angka bulat/);
  assert.match(status({ carCount: "100000" }).message, /angka bulat/);
  assert.match(status({ carStatus: "closed" }).message, /Alasan/);
  assert.equal(validate.cleanText("a\u0000b\u0007c", 10), "abc");
});

await test("persetujuan: default, simpan, tarik, versi, hapus", () => {
  const read = () => JSON.parse(localStorage.getItem("parking_consent"));
  assert.equal(localStorage.getItem("parking_consent"), null);
  assert.equal(consent.saveConsent({ maps: "denied" }), true);
  assert.equal(read().items.maps.status, "denied");
  consent.saveConsent({ maps: "granted" });
  assert.equal(read().items.maps.status, "granted");
  assert.ok(read().items.maps.grantedAt);
  consent.saveConsent({ maps: "denied" });
  assert.equal(read().items.maps.status, "withdrawn");
  consent.saveConsent({ maps: "granted" });
  assert.equal(consent.statusOf(read(), "maps"), "granted");
  assert.equal(consent.statusOf({ ...read(), version: "lama" }, "maps"), "unset");
  assert.equal(consent.statusOf({ version: consent.PRIVACY_VERSION, items: {} }, "maps"), "unset");
  assert.equal(consent.clearConsent(), true);
  assert.equal(localStorage.getItem("parking_consent"), null);
});

await test("log aktivitas: terbatas, tanpa kata sandi", () => {
  const actor = { id: 1, name: "A", role: "admin", level: "super", hash: "x" };
  for (let i = 0; i < 350; i++) activity.logActivity(actor, "status", `e${i}`);
  const list = JSON.parse(localStorage.getItem("parking_activity"));
  assert.equal(list.length, activity.ACTIVITY_LIMIT);
  assert.equal(list[0].detail, "e349");
  assert.equal(list[0].by.hash, undefined);
});


await test("penyimpanan penuh: gagal simpan, data lama utuh", () => {
  store.save("uji_penuh", ["lama"]);
  const before = localStorage.getItem("uji_penuh");
  localStorage.quota = localStorage.dump().length + 5;
  assert.equal(store.save("uji_penuh", ["x".repeat(1000)]), false);
  localStorage.quota = Infinity;
  assert.equal(localStorage.getItem("uji_penuh"), before);
});

// Pengukuran performa dengan data simulasi (angka dicetak apa adanya)
const perf = [];
const time = (label, fn) => {
  const start = performance.now();
  const out = fn();
  perf.push(`${label}: ${(performance.now() - start).toFixed(1)} ms`);
  return out;
};
const parkingList = Array.from({ length: 2000 }, (_, i) => ({
  id: i + 1, name: `Lokasi ${i + 1}`, lat: 3.55 + (i % 100) * 0.0005, lng: 98.65 + Math.floor(i / 100) * 0.0005,
  carStatus: ["empty", "available", "almost_full", "full", "closed"][i % 5], motorcycleStatus: "available",
  officer: "Petugas", updatedAt: new Date().toISOString(), notes: "Petunjuk akses ".repeat(10),
}));
const dest = { lat: 3.5615, lng: 98.6575 };
await test("performa: rekomendasi 2000 lokasi", () => {
  const out = time("recommend 2000 lokasi", () => recommend(parkingList, dest, "car"));
  assert.ok(out.results.length > 0);
  time("pencarian nama (filter) 2000 lokasi", () => parkingList.filter((p) => p.name.toLowerCase().includes("lokasi 19")));
  time("simpan 2000 lokasi (JSON + localStorage)", () => store.save("uji_besar", parkingList));
  time("baca ulang 2000 lokasi", () => JSON.parse(localStorage.getItem("uji_besar")));
  perf.push(`ukuran 2000 lokasi: ${(localStorage.getItem("uji_besar").length / 1024).toFixed(0)} KB`);
});

await vite.close();
for (const [status, text] of results) console.log(status, text);
console.log("\n" + perf.join("\n"));
process.exit(results.some(([s]) => s === "GAGAL") ? 1 : 0);
