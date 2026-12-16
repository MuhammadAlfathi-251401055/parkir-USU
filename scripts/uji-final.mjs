/**
 * Uji integrasi arsitektur Supabase.
 * Jalankan: node scripts/uji-final.mjs
 *
 * Pengujian ini memeriksa struktur implementasi, bukan koneksi
 * atau operasi langsung ke database Supabase.
 */

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const readSource = async (path) =>
  readFile(resolve(process.cwd(), path), "utf8");

const results = [];

async function test(name, fn) {
  try {
    await fn();
    results.push(["OK ", name]);
  } catch (error) {
    results.push(["GAGAL", `${name}: ${error.message}`]);
  }
}

const auth = await readSource("src/context/AuthContext.jsx");
const parking = await readSource("src/context/ParkingContext.jsx");
const supabase = await readSource("src/lib/supabase.js");
const activity = await readSource("src/utils/activity.js");

// AUTHENTICATION

await test("Auth: menggunakan Supabase Auth", () => {
  assert.match(auth, /supabase\.auth\.signInWithPassword/);
  assert.match(auth, /supabase\.auth\.getSession/);
  assert.match(auth, /supabase\.auth\.onAuthStateChange/);
  assert.match(auth, /supabase\.auth\.signOut/);
});

await test("Auth: username dipetakan ke email internal", () => {
  assert.match(auth, /@parkir-usu\.example\.com/);
  assert.match(auth, /trim\(\)\.toLowerCase\(\)/);
});

await test("Auth: profil pengguna berasal dari tabel profiles", () => {
  assert.match(auth, /\.from\("profiles"\)/);
  assert.match(auth, /\.select\("id, name, username, role, parking_id"\)/);
  assert.match(auth, /parkingId:\s*profile\.parking_id/);
});

await test("Auth: login memvalidasi input kosong", () => {
  assert.match(auth, /Username dan password wajib diisi/);
  assert.match(auth, /if \(!normalizedUsername \|\| !password\)/);
});

await test("Auth: login gagal jika kredensial tidak sesuai", () => {
  assert.match(auth, /Username atau password tidak sesuai/);
  assert.match(auth, /if \(error\)/);
});

await test("Auth: profil gagal dimuat menyebabkan logout", () => {
  assert.match(auth, /Profil akun tidak ditemukan/);
  assert.match(auth, /await supabase\.auth\.signOut\(\)/);
});

await test("Auth: pengelolaan akun menggunakan Supabase Edge Function", () => {
  assert.match(auth, /const saveUser = async \(values\) =>/);
  assert.match(auth, /const deleteUser = async \(id\) =>/);
  assert.match(auth, /supabase\.functions\.invoke\(/);
  assert.match(auth, /"manage-users"/);

  assert.match(auth, /action: isEditing \? "update" : "create"/);
  assert.match(auth, /action: "delete"/);

  assert.match(auth, /await refreshUsers\(\)/);
  assert.match(auth, /if \(!data\?\.success\)/);
});

// PARKING DATA

await test("Parkir: membaca data dari tabel Supabase", () => {
  assert.match(parking, /\.from\("parking_locations"\)/);
  assert.match(parking, /\.from\("parking_history"\)/);
  assert.match(parking, /\.from\("app_settings"\)/);
});

await test("Parkir: status kendaraan disimpan ke kolom database", () => {
  assert.match(parking, /car_status:\s*data\.carStatus/);
  assert.match(parking, /motorcycle_status:\s*data\.motorcycleStatus/);
  assert.match(parking, /car_count:\s*data\.carCount/);
  assert.match(parking, /motor_count:\s*data\.motorCount/);
});

await test("Parkir: riwayat perubahan mencatat identitas aktor", () => {
  assert.match(parking, /actor_id:\s*actor\.id/);
  assert.match(parking, /actor_name:\s*actor\.name/);
  assert.match(parking, /actor_role:\s*actor\.role/);
  assert.match(parking, /insertHistory/);
});

await test("Parkir: petugas dibatasi pada lokasi tugas", () => {
  assert.match(parking, /user\.role === "admin"/);

  assert.match(
    parking,
    /user\.role === "officer"\s*&&\s*Number\(user\.parkingId\)\s*===\s*Number\(id\)/,
  );

  assert.match(
    parking,
    /Anda hanya dapat mengubah lokasi tugas Anda\./,
  );
});

await test("Parkir: perubahan sesi hanya untuk Admin", () => {
  assert.match(parking, /if \(user\.role !== "admin"\) return DENIED/);
  assert.match(parking, /graduation_session/);
  assert.match(parking, /session_end/);
  assert.match(parking, /session_start/);
});

await test("Parkir: operasi CRUD lokasi menggunakan Supabase", () => {
  assert.match(parking, /\.from\("parking_locations"\)/);
  assert.match(parking, /\.insert\(payload\)/);
  assert.match(parking, /\.update\(payload\)/);
  assert.match(parking, /\.delete\(\)/);
});

await test("Parkir: perubahan data menggunakan Realtime", () => {
  assert.match(parking, /postgres_changes/);
  assert.match(parking, /parking_locations/);
  assert.match(parking, /parking_history/);
  assert.match(parking, /app_settings/);
  assert.match(parking, /removeChannel/);
});

// FOTO LOKASI

await test("Foto: menggunakan Supabase Storage", () => {
  assert.match(parking, /\.storage/);
  assert.match(parking, /\.from\("parking-photos"\)/);
  assert.match(parking, /\.upload\(/);
  assert.match(parking, /getPublicUrl/);
});

// ACTIVITY LOG

await test("Aktivitas: disimpan ke tabel activity_logs", () => {
  assert.match(activity, /\.from\("activity_logs"\)/);
  assert.match(activity, /\.insert\(/);
  assert.match(activity, /actor_id/);
  assert.match(activity, /actor_name/);
  assert.match(activity, /actor_role/);
});

await test("Aktivitas: data dibaca dan diperbarui melalui Realtime", () => {
  assert.match(activity, /\.select\(/);
  assert.match(activity, /postgres_changes/);
  assert.match(activity, /activity_logs/);
});

// SUPABASE CLIENT

await test("Supabase: konfigurasi menggunakan environment variable", () => {
  assert.match(supabase, /VITE_SUPABASE_URL/);
  assert.match(supabase, /VITE_SUPABASE_ANON_KEY/);
  assert.match(supabase, /createClient/);
});

await test("Supabase: konfigurasi kosong menghasilkan error", () => {
  assert.match(supabase, /Konfigurasi Supabase belum lengkap/);
  assert.match(supabase, /if \(!supabaseUrl \|\| !supabaseKey\)/);
});

await test("Supabase: WebSocket disiapkan untuk lingkungan Node", () => {
  assert.match(supabase, /import\("ws"\)/);
  assert.match(supabase, /transport:\s*WebSocket/);
});

// PEMERIKSAAN SISA SISTEM LAMA

await test("Migrasi: konteks tidak lagi memakai akun LocalStorage lama", () => {
  assert.doesNotMatch(auth, /parking_accounts/);
  assert.doesNotMatch(auth, /writeSession/);
  assert.doesNotMatch(auth, /sessionStorage/);
});

await test("Migrasi: konteks parkir tidak memakai penyimpanan lokal lama", () => {
  assert.doesNotMatch(parking, /parking_data_v2/);
  assert.doesNotMatch(parking, /localStorage/);
  assert.doesNotMatch(parking, /sessionStorage/);
});

// HASIL

for (const [status, message] of results) {
  console.log(status, message);
}

const passed = results.filter(([status]) => status === "OK ").length;
const failed = results.length - passed;

console.log(`\n${passed}/${results.length} uji lulus`);

if (failed > 0) {
  console.error(`${failed} pengujian gagal.`);
  process.exitCode = 1;
} else {
  console.log("Seluruh pemeriksaan struktur integrasi berhasil.");
}