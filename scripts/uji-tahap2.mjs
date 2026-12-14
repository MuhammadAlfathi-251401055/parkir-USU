
// Uji logika tahap 2 (tanpa browser): node scripts/uji-tahap2.mjs
import assert from "node:assert/strict";
import { createServer } from "vite";

// Penyimpanan palsu dengan batas ukuran untuk menguji penyimpanan penuh
const makeStorage = () => {
  const map = new Map();

  const api = {
    quota: Infinity,

    getItem: (key) => (map.has(key) ? map.get(key) : null),

    setItem(key, value) {
      const size = [...map].reduce(
        (total, [storedKey, storedValue]) =>
          total +
          (storedKey === key ? 0 : storedKey.length + storedValue.length),
        0,
      );

      if (size + key.length + String(value).length > api.quota) {
        throw new Error("QuotaExceededError");
      }

      map.set(key, String(value));
    },

    removeItem: (key) => map.delete(key),
    clear: () => map.clear(),
    dump: () => [...map.values()].join("\n"),
  };

  return api;
};

globalThis.localStorage = makeStorage();
globalThis.sessionStorage = makeStorage();
globalThis.window = { addEventListener() {} };

const vite = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});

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
const validate = await load("/src/utils/validate.js");
const consent = await load("/src/hooks/useConsent.js");
const activity = await load("/src/utils/activity.js");
const { recommend } = await load("/src/utils/recommend.js");

// Pengujian waktu
await test("waktu: teks lama terbaca, usia pembaruan akurat", async () => {
  const time = await load("/src/utils/time.js");

  const at = Date.parse("2026-12-14T05:30:00.000Z");

  assert.equal(
    time.toTime("14 Desember 2026 pukul 05.30"),
    Date.parse("2026-12-13T22:30:00.000Z"),
  );

  assert.equal(
    time.toTime("14 Desember 2026, pukul 12.30 WIB"),
    at,
  );

  assert.ok(Number.isNaN(time.toTime("Belum diperbarui")));

  assert.equal(
    time.formatDateTime("14 Desember 2026 pukul 12.30"),
    "14 Desember 2026, pukul 12.30 WIB",
  );

  const iso = new Date(at).toISOString();
  const age = (ms) => time.ageText(iso, at + ms);

  assert.equal(age(20 * 1000), "Baru diperbarui");
  assert.equal(age(60 * 1000), "1 menit lalu");
  assert.equal(age(59 * 60 * 1000), "59 menit lalu");
  assert.equal(age(3 * 3600 * 1000), "3 jam lalu");
  assert.equal(age(2 * 86400 * 1000), "2 hari lalu");

  assert.equal(
    time.ageText("rusak", at),
    "Usia data tidak diketahui",
  );

  assert.equal(time.freshness(iso, at + 10 * 60 * 1000), "fresh");
  assert.equal(time.freshness(iso, at + 40 * 60 * 1000), "old");
});

// Pengujian validasi akun
await test("validasi akun", () => {
  const users = [
    { id: 1, username: "admin" },
    { id: 2, username: "petugas1" },
  ];

  const parking = [{ id: 1 }];
  const validateUser = (values) =>
    validate.validateUser(values, users, parking);

  assert.match(
    validateUser({ name: "", username: "x" }).message,
    /wajib/,
  );

  assert.match(
    validateUser({
      name: "N",
      username: "a b",
      password: "123456",
      role: "officer",
      parkingId: 1,
    }).message,
    /Username/,
  );

  assert.match(
    validateUser({
      name: "N",
      username: "ADMIN",
      password: "123456",
      role: "admin",
    }).message,
    /sudah dipakai/,
  );

  assert.match(
    validateUser({
      name: "N",
      username: "baru1",
      password: "123",
      role: "admin",
    }).message,
    /Password/,
  );

  assert.match(
    validateUser({
      name: "N",
      username: "baru1",
      password: "123456",
      role: "officer",
    }).message,
    /Lokasi tugas/,
  );

  const valid = validateUser({
    name: "N",
    username: "baru1",
    password: "123456",
    role: "officer",
    parkingId: 1,
  });

  assert.equal(valid.data.password, undefined);
  assert.equal(valid.password, "123456");

  assert.equal(
    validateUser({
      id: 2,
      name: "P",
      username: "petugas1",
      password: "",
      role: "officer",
      parkingId: 1,
    }).data.username,
    "petugas1",
  );
});

// Pengujian validasi lokasi dan status parkir
await test("validasi lokasi, status, dan teks berbahaya", () => {
  const good = {
    name: "<b>Lokasi</b>",
    location: { lat: 3.56, lng: 98.65 },
    notes: "",
    photo: "",
  };

  assert.equal(
    validate.validateParking(good, []).data.name,
    "<b>Lokasi</b>",
  );

  assert.match(
    validate.validateParking(
      { ...good, location: { lat: 91, lng: 0 } },
      [],
    ).message,
    /titik/,
  );

  assert.match(
    validate.validateParking({ ...good, name: " " }, []).message,
    /wajib/,
  );

  assert.match(
    validate.validateParking(
      { ...good, photo: "javascript:alert(1)" },
      [],
    ).message,
    /foto/,
  );

  assert.match(
    validate.validateParking(
      { ...good, name: "x".repeat(81) },
      [],
    ).message,
    /80/,
  );

  assert.equal(
    validate.validateParking(
      { ...good, photo: "data:image/jpeg;base64,AAAA" },
      [],
    ).data.photo,
    "data:image/jpeg;base64,AAAA",
  );

  const validateStatus = (extra) =>
    validate.validateStatus({
      carStatus: "empty",
      motorcycleStatus: "full",
      ...extra,
    });

  assert.ok(validateStatus({ carCount: "10" }).data);

  assert.match(
    validateStatus({ carCount: "-1" }).message,
    /angka bulat/,
  );

  assert.match(
    validateStatus({ carCount: "1.5" }).message,
    /angka bulat/,
  );

  assert.match(
    validateStatus({ carCount: "100000" }).message,
    /angka bulat/,
  );

  assert.match(
    validateStatus({ carStatus: "closed" }).message,
    /Alasan/,
  );

  assert.equal(validate.cleanText("a\u0000b\u0007c", 10), "abc");
});

// Pengujian persetujuan privasi
await test("persetujuan: default, simpan, tarik, versi, hapus", () => {
  const read = () =>
    JSON.parse(localStorage.getItem("parking_consent"));

  assert.equal(localStorage.getItem("parking_consent"), null);

  assert.equal(
    consent.saveConsent({ maps: "denied" }),
    true,
  );

  assert.equal(read().items.maps.status, "denied");

  consent.saveConsent({ maps: "granted" });

  assert.equal(read().items.maps.status, "granted");
  assert.ok(read().items.maps.grantedAt);

  consent.saveConsent({ maps: "denied" });

  assert.equal(read().items.maps.status, "withdrawn");

  consent.saveConsent({ maps: "granted" });

  assert.equal(consent.statusOf(read(), "maps"), "granted");

  assert.equal(
    consent.statusOf(
      { ...read(), version: "lama" },
      "maps",
    ),
    "unset",
  );

  assert.equal(
    consent.statusOf(
      { version: consent.PRIVACY_VERSION, items: {} },
      "maps",
    ),
    "unset",
  );

  assert.equal(consent.clearConsent(), true);
  assert.equal(localStorage.getItem("parking_consent"), null);
});

// Pengujian aktivitas yang masih relevan
await test("aktivitas: label dan validasi aktor", async () => {
  assert.equal(activity.ACTION_LABELS.login, "Login");
  assert.equal(activity.ACTION_LABELS.logout, "Logout");
  assert.equal(activity.ACTION_LABELS.status, "Status parkir");

  assert.equal(await activity.logActivity(null, "status"), false);
  assert.equal(await activity.logActivity({}, "status"), false);
});

// Pengujian kondisi penyimpanan penuh
await test("penyimpanan penuh: gagal simpan, data lama utuh", () => {
  store.save("uji_penuh", ["lama"]);

  const before = localStorage.getItem("uji_penuh");

  localStorage.quota = localStorage.dump().length + 5;

  assert.equal(
    store.save("uji_penuh", ["x".repeat(1000)]),
    false,
  );

  localStorage.quota = Infinity;

  assert.equal(localStorage.getItem("uji_penuh"), before);
});

// Pengukuran performa dengan data simulasi
const perf = [];

const measure = (label, fn) => {
  const start = performance.now();
  const output = fn();

  perf.push(
    `${label}: ${(performance.now() - start).toFixed(1)} ms`,
  );

  return output;
};

const parkingList = Array.from({ length: 2000 }, (_, i) => ({
  id: i + 1,
  name: `Lokasi ${i + 1}`,
  lat: 3.55 + (i % 100) * 0.0005,
  lng: 98.65 + Math.floor(i / 100) * 0.0005,
  carStatus: ["empty", "available", "almost_full", "full", "closed"][i % 5],
  motorcycleStatus: "available",
  officer: "Petugas",
  updatedAt: new Date().toISOString(),
  notes: "Petunjuk akses ".repeat(10),
}));

const destination = { lat: 3.5615, lng: 98.6575 };

await test("performa: rekomendasi 2000 lokasi", () => {
  const output = measure(
    "recommend 2000 lokasi",
    () => recommend(parkingList, destination, "car"),
  );

  assert.ok(output.results.length > 0);

  measure(
    "pencarian nama (filter) 2000 lokasi",
    () =>
      parkingList.filter((parking) =>
        parking.name.toLowerCase().includes("lokasi 19"),
      ),
  );

  measure(
    "simpan 2000 lokasi (JSON + penyimpanan lokal)",
    () => store.save("uji_besar", parkingList),
  );

  measure(
    "baca ulang 2000 lokasi",
    () => JSON.parse(localStorage.getItem("uji_besar")),
  );

  perf.push(
    `ukuran 2000 lokasi: ${
      (localStorage.getItem("uji_besar").length / 1024).toFixed(0)
    } KB`,
  );
});

// Tutup Vite dan tampilkan hasil
await vite.close();

for (const [status, message] of results) {
  console.log(status, message);
}

console.log("\n" + perf.join("\n"));

process.exit(
  results.some(([status]) => status === "GAGAL") ? 1 : 0,
);
