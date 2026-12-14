# Perubahan Parkir USU (2)

Perbandingan antara **kondisi yang dicatat di `perubahan.md`** (versi lama) dan **kode terbaru** (`repomix-output.xml`).

Catatan cara membandingkan:
- Kode versi lama tidak tersedia. Pembandingnya adalah uraian di `perubahan.md`, jadi perubahan kecil yang tidak pernah diuraikan di sana (misalnya teks atau class styling) bisa tidak terdeteksi.
- `perubahan.md` di dalam repo sudah punya tambahan bagian **Tahap 1**, **Tahap 2**, dan **Final Fix**. Bagian itu ikut dicek ke kode. Yang tidak cocok dicatat di [bagian 5](#5-catatan-di-perubahanmd-repo-yang-tidak-cocok-dengan-kode).
- `package-lock.json` tidak ada di repomix. File biner (`hero.png`) hanya bisa dicek lewat daftar path.

## Ringkasan

| Kategori | Jumlah |
|---|---|
| File baru | 35 (termasuk `perubahan.md` repo dan `hero.png` yang muncul lagi) |
| File dihapus | 0 |
| File diubah | 33 |
| File tanpa perubahan yang terdeteksi | 16 |

Garis besarnya:

1. **Fitur chat/pesan dinonaktifkan.** Halaman Bantuan (pengunjung) dan Pesan (admin, petugas) hanya menampilkan "Fitur chat belum tersedia dan akan aktif setelah database terhubung." **Pesan dari admin** dan **Lapor masalah ke admin** yang ada di versi lama sekarang tidak bisa dipakai.
2. Keamanan akun: password di-hash, sesi 8 jam, pembatas login, dan hak akses dicek di lapisan data.
3. Admin dibagi dua: **Super Admin** (hanya satu) dan **Admin** dengan izin yang bisa diatur.
4. Fitur baru: Parkir Terdekat, riwayat status, indikator usia data, log aktivitas, dan halaman Privasi.
5. Penyimpanan dirapikan (cache, cadangan data rusak, peringatan gagal simpan).
6. Ada skrip uji otomatis (`npm test`).

---

## 1. File baru (35)

### Komponen (`src/components/`) - 12
| File | Fungsi | Status pemakaian |
|---|---|---|
| `ChatUnavailable.jsx` | Kartu "Fitur chat belum tersedia" | Dipakai 3 halaman pesan |
| `ConfirmDialog.jsx` | Dialog konfirmasi (`<dialog>` bawaan browser) | Dipakai |
| `ConsentPrompt.jsx` | Kartu Setuju / Tolak sebelum pratinjau Google Maps | Dipakai di Detail Lokasi |
| `ErrorBoundary.jsx` | Kalau satu bagian gagal tampil, muncul pesan dan tombol "Muat ulang" | Dipakai di semua layout |
| `HistoryList.jsx` | Riwayat per lokasi (10 entri, lalu "Tampilkan lebih banyak") | Dipakai di Dashboard Admin |
| `PermissionInput.jsx` | Centang izin admin (Buat, Lihat, Ubah, Hapus) dan petugas yang boleh diakses | Dipakai di halaman Akun |
| `StorageNotice.jsx` | Banner peringatan kalau penyimpanan penuh, diblokir, atau ada data tidak valid | Dipakai global |
| `UpdateInfo.jsx` | Waktu pembaruan (WIB) dan label usia data berwarna | Dipakai |
| `ChatMessages.jsx` | Daftar pesan dan kotak tulis pesan | **Tidak aktif** |
| `InternalChat.jsx` | Chat Admin dan Petugas | **Tidak aktif, tidak bisa di-build** |
| `SupportChat.jsx` | Chat Pengguna dan Admin | **Tidak aktif, tidak bisa di-build** |
| `JsonTransfer.jsx` | Ekspor/impor chat JSON | **Tidak aktif** |

### Halaman - 5
| File | Route | Fungsi |
|---|---|---|
| `pages/visitor/Recommendation.jsx` | `/recommend` | Parkir Terdekat dari Auditorium USU |
| `pages/visitor/Privacy.jsx` | `/privacy` | Privasi dan Persetujuan |
| `pages/visitor/Support.jsx` | `/support` | Bantuan (hanya pemberitahuan chat belum tersedia) |
| `pages/officer/OfficerMessages.jsx` | `/officer/messages` | Pesan petugas (hanya pemberitahuan) |
| `pages/admin/AdminActivity.jsx` | `/admin/activity` | Log aktivitas, khusus Super Admin |

Detail **Parkir Terdekat**:
- Tujuan tetap **Auditorium USU** (`GRADUATION_VENUE` di `config.js`). Pengunjung tidak bisa memilih tujuan lain.
- Pilihan kendaraan Motor (bawaan) atau Mobil, tersimpan di alamat (`?kendaraan=motor|mobil`).
- Diurutkan dari jarak garis lurus (Haversine). Di bawah 30 m ditulis "Di lokasi acara".
- Kosong, Tersedia, dan Hampir Penuh direkomendasikan. Penuh, Ditutup, dan lokasi tanpa koordinat masuk "Tidak direkomendasikan" beserta alasannya.
- Tiap hasil memuat status, usia data, perkiraan jumlah kendaraan, catatan, tombol Detail dan Google Maps.
- Tidak butuh GPS.

Detail **Privasi**:
- Satu pilihan opsional: **Pratinjau Google Maps** (Setuju / Tolak / Tarik, lalu "Simpan Pilihan").
- Daftar data yang dipakai (GPS, data parkir, Google Maps, pilihan persetujuan), tombol "Hapus catatan pilihan", dan keterbatasan.
- Bisa dibuka dari navigasi pengunjung, Halaman Awal, dan Login.

### Hook, util, data, konfigurasi - 14
| File | Fungsi |
|---|---|
| `config.js` | Ambang usia data (15 dan 30 menit), batas riwayat 100, jeda kirim ganda 60 detik, pesan 1000 karakter, foto 15 MB, titik Auditorium |
| `utils/accounts.js` | Akun, tingkat admin, izin, sesi, migrasi password lama ke hash |
| `utils/crypto.js` | Hash PBKDF2-SHA256 (150.000 iterasi, salt per akun) |
| `utils/store.js` | Baca/tulis localStorage dengan cache, cadangan `<kunci>__rusak`, sinkronisasi antar-tab |
| `utils/activity.js` | Log aktivitas (maksimal 300 entri) |
| `utils/status.js` | Label status dan daftar status yang bisa dipakai |
| `utils/recommend.js` | Pengurutan lokasi terdekat |
| `utils/time.js` | Format WIB, pembacaan teks waktu lama, usia data |
| `utils/chat.js` | Logika pesan. Sebagian fungsinya hilang, lihat bagian 6 |
| `hooks/useConsent.js` | Menyimpan pilihan persetujuan |
| `hooks/useNow.js` | Waktu sekarang, diperbarui tiap 10 detik |
| `hooks/useChats.js` | Penyimpanan chat (**tidak aktif**) |
| `hooks/useUnread.js` | Hitung pesan belum dibaca (**tidak dipakai**) |
| `data/destinations.js` | 5 gedung tujuan contoh (**tidak dipakai**) |

### Lainnya - 4
| File | Keterangan |
|---|---|
| `scripts/uji-tahap2.mjs` | 11 uji logika |
| `scripts/uji-final.mjs` | 20 uji akun dan otorisasi |
| `perubahan.md` | Catatan perubahan di dalam repo |
| `src/assets/hero.png` | Di versi lama tercatat dihapus, sekarang ada lagi. Tidak di-import di mana pun |

## 2. File dihapus (0)

Tidak ada file versi lama yang hilang.

---

## 3. File yang diubah (33)

### Konfigurasi dan dokumentasi (2)
- **`package.json`**: tambah script `test`. Tidak ada dependensi baru, `leaflet` tetap `1.9.4`.
- **`README.md`**: fitur Admin dan Super Admin ditambahkan, akun `admin` diberi label Super Admin, dan ada keterangan tempat wisuda. Di versi lama isinya masih sama dengan README asli.

### Data (1)
- **`data/userData.js`**: akun `admin` mendapat `level: "super"`. Akun dan password demo tidak berubah.

### State dan autentikasi (3)
- **`main.jsx`**
  - Menjalankan `migrateAccounts()` saat aplikasi dibuka.
  - Menambah `ErrorBoundary` dan `StorageNotice`. Urutan provider tetap.
- **`context/AuthContext.jsx`**
  - `login` jadi **async** dan memverifikasi hash, bukan mencocokkan password polos.
  - Password lama dimigrasikan otomatis ke hash. Field `password` tidak boleh tersimpan lagi.
  - Tanpa Web Crypto (HTTP selain localhost), login, buat akun, dan ganti password **ditolak**.
  - 5 kali gagal login mengunci 30 detik (`parking_login_guard`, berlaku untuk semua username di browser itu).
  - Sesi berisi `{ id, exp }`, berakhir otomatis setelah **8 jam**. Versi lama hanya menyimpan `id`.
  - `user` dan `users` tidak membawa `password`, `salt`, atau `hash`.
  - `saveUser` dan `deleteUser` memakai pelaku dari sesi dan mengecek izin dua kali (sebelum dan sesudah hashing).
  - Akun petugas yang dihapus otomatis dilepas dari daftar izin admin.
  - Nilai baru: `isSuperAdmin`.
- **`context/ParkingContext.jsx`**
  - Parameter `user` **dihapus**: `updateParkingStatus(id, values)` dan `resetParkingData()`. Pelaku diambil dari sesi.
  - Reset status, akhiri sesi, dan mulai sesi **hanya Super Admin**.
  - Foto: format dicek, id lokasi harus ada, dan petugas hanya boleh di lokasinya.
  - Kirim ulang status yang sama oleh orang yang sama dalam 60 detik diabaikan.
  - Ubah status, reset, tambah, ubah lokasi, dan foto dicatat di **riwayat** (`parking_history`, 100 entri per lokasi). Hapus lokasi ikut menghapus riwayatnya.
  - Tindakan penting masuk log aktivitas.
  - `updatedAt` sekarang format ISO. Teks lama yang dikenali dikonversi, yang tidak dikenali jadi "Belum diperbarui" dan status lokasi itu jadi Kosong.
  - `officer` kosong ditampilkan "Belum ada petugas".
  - Simpan gagal tidak lagi memunculkan `alert`, tetapi banner dan pesan hasil. Data lama tetap utuh.
  - **Dihapus:** `sendReport`, `sendNotice`, `deleteNotice`, `toggleReport`, `deleteReport`, dan data `parking_reports`/`parking_notices`.

### Routing (2)
- **`routes/AppRoutes.jsx`**
  - Route baru: `/recommend`, `/support`, `/privacy`, `/officer/messages`, `/admin/activity`.
  - `/admin/messages` sudah ada sebelumnya, isinya yang berubah.
  - `/parking/map` tetap tidak ada. Kalau dibuka, muncul "Lokasi Tidak Ditemukan".
- **`routes/ProtectedRoute.jsx`**: tambah opsi `superOnly`. Admin biasa yang membuka `/admin/activity` diarahkan ke dashboard.

### Layout dan navbar (4)
- **`layouts/VisitorLayout.jsx`**
  - Menu: Beranda, Lokasi, **Terdekat**, **Bantuan**, Panduan, **Privasi**, Halaman Awal.
  - GPS hanya diambil di `/home`, `/parking` (termasuk detail), dan `/guide`.
  - Tambah `ErrorBoundary`.
- **`layouts/AdminLayout.jsx`**
  - Judul "Super Admin" atau "Admin". Menu **Log** hanya untuk Super Admin.
  - **Badge jumlah laporan di menu Pesan dihapus.**
  - Wrapper layout dipindah ke `Navbar`, tambah `ErrorBoundary`.
- **`layouts/OfficerLayout.jsx`**: tambah menu **Pesan**, judul "Petugas", tambah `ErrorBoundary`.
- **`components/Navbar.jsx`**
  - Tinggi layar penuh (`h-dvh`). Hanya isi halaman yang di-scroll, navbar tetap di tempat.
  - Pindah halaman mulai dari atas lagi.
  - Di mobile, tombol Keluar, Halaman Awal, dan Privasi ada di header atas. Menu lain di bawah.

### Halaman pengunjung (1)
- **`ParkingDetail.jsx`**
  - Pratinjau satelit **hanya dimuat setelah disetujui** (versi lama langsung dimuat).
  - "Informasi Pembaruan" memakai `UpdateInfo` dan menampilkan perubahan status terakhir (misalnya Kosong → Penuh).
  - Tombol Maps dan pratinjau hanya muncul kalau koordinat valid.

### Login dan sambutan (2)
- **`Login.jsx`**: login async dengan status "Memeriksa akun...", peringatan HTTPS, pesan dari sistem (termasuk terkunci), dan link Privasi.
- **`Welcome.jsx`**: tambah link "Privasi & Persetujuan". Halaman memakai `h-dvh` dengan scroll sendiri.

### Dashboard dan halaman admin (5)
- **`AdminDashboard.jsx`**
  - Tiap lokasi punya **Riwayat** (baru dirender saat dibuka) dan label usia data.
  - Akhiri/mulai sesi dan reset hanya tampil untuk Super Admin. Admin biasa mendapat keterangan.
  - Modal konfirmasi memakai `ConfirmDialog`.
- **`OfficerDashboard.jsx`**
  - **Dihapus:** kotak "Pesan dari admin" dan form "Lapor masalah ke admin".
  - Tambah label usia data. Status, form status, dan foto tetap ada.
- **`AdminMessages.jsx`**: seluruh isi (kirim pesan, kelola laporan) **diganti pemberitahuan chat belum tersedia**.
- **`AdminUsers.jsx`**
  - Daftar hanya berisi akun yang boleh dilihat, diurutkan Super Admin, Admin, lalu Petugas.
  - Pilihan Peran hanya untuk Super Admin saat menambah akun.
  - Super Admin bisa mengatur izin tiap Admin.
  - Tombol Tambah, Ubah, dan Hapus mengikuti izin. Akun sendiri diberi tanda "(Anda)".
- **`AdminParking.jsx`**: titik hanya diisikan ke form kalau koordinat valid, dan ada batas panjang nama (80) dan petunjuk (500).

### Komponen lama (8)
- **`CrudManager.jsx`**
  - `window.confirm` diganti `ConfirmDialog`.
  - Form digulir ke tampilan dan kolom pertama difokuskan.
  - Simpan bisa async ("Menyimpan…"), ada pesan sukses.
  - Peta diunduh hanya saat form dibuka.
  - Tambah opsi `note`, `mark`, `canAdd`, `canEdit`, `canDelete`, dan field kustom.
- **`LocationPicker.jsx`**: tambah **input koordinat manual** dan peringatan kalau gambar peta gagal dimuat.
- **`StatusForm.jsx`**: menyesuaikan `updateParkingStatus` tanpa `user`.
- **`ParkingCard.jsx`**: tambah waktu pembaruan dan usia data.
- **`ParkingPhoto.jsx`**: lazy load, dan "Foto gagal dimuat" kalau gambar rusak.
- **`PhotoInput.jsx`**: batas file 15 MB dan menampilkan pesan kalau simpan foto ditolak.
- **`Distance.jsx`**: format jarak pindah ke `formatDistance`, ada pesan "Koordinat lokasi belum tersedia".
- **`StatusBadge.jsx`**: label diambil dari `utils/status.js`.

### Hook dan util lama (4)
- **`hooks/useUserLocation.js`**: hanya berjalan kalau diminta layout, dan pergeseran di bawah 10 m tidak merender ulang.
- **`utils/geo.js`**: tambah `isValidPoint` dan `formatDistance`.
- **`utils/image.js`**: latar putih sebelum dikompres ke JPEG.
- **`utils/validate.js`**: aturan diperketat:

| Data | Aturan sekarang |
|---|---|
| Username | 3-30 karakter: huruf, angka, `.`, `_`, `-` |
| Password | 6-128 karakter (lama: minimal 6) |
| Nama akun | maksimal 60 |
| Nama lokasi | maksimal 80 |
| Koordinat | lintang -90..90, bujur -180..180 |
| Petunjuk akses | maksimal 500 |
| Foto | hanya data URL JPEG, PNG, WebP |
| Jumlah kendaraan | bulat 0-99999 |
| Alasan / catatan | maksimal 200 / 500 |
| Admin dengan izin Lihat | wajib memilih petugas atau semua petugas |

### Gaya global (1)
- **`index.css`**: `html, body` jadi `height: 100%` dan `overflow: hidden` untuk mendukung navbar tetap.

### Tanpa perubahan yang terdeteksi (16)
`App.jsx`, `vite.config.js`, `eslint.config.js`, `index.html`, `.gitignore`, `public/favicon.svg`, `public/icons.svg`, `data/parkingData.js`, `Home.jsx`, `ParkingList.jsx`, `AccessGuide.jsx`, `ParkingMap.jsx`, `BackLink.jsx`, `StatusInfo.jsx`, `StatusList.jsx`, `VehicleStatus.jsx`.

---

## 4. Status, hak akses, dan data

### Status parkir
Tetap 5: Kosong, Tersedia, Hampir Penuh, Penuh, Ditutup. Yang baru adalah label **usia data**:

| Usia | Warna | Teks |
|---|---|---|
| kurang dari 1 menit | hijau | Baru diperbarui |
| sampai 15 menit | hijau | "N menit lalu" |
| lebih dari 15 sampai 30 menit | oranye | "N menit lalu" |
| lebih dari 30 menit | merah | "N menit/jam/hari lalu" |

### Hak akses
| Tindakan | Super Admin | Admin | Petugas |
|---|---|---|---|
| Ubah status dan foto | Semua lokasi | Semua lokasi | Lokasi tugas saja (status hanya saat sesi aktif) |
| Kelola lokasi | Ya | Ya | Tidak |
| Akun petugas | Semua | Sesuai izin | Tidak |
| Akun admin | Semua admin | Akun sendiri saja | Tidak |
| Akhiri/mulai sesi, reset | Ya | **Tidak** (lama: ya) | Tidak |
| Log aktivitas | Ya | Tidak | Tidak |

- Super Admin **hanya satu** (admin paling awal), tidak bisa dibuat lagi atau dihapus.
- Admin lain dari versi lama menjadi Admin **tanpa izin** atas akun petugas sampai diberi oleh Super Admin.
- Izin Ubah atau Hapus otomatis menyertakan Lihat.

### Penyimpanan
| Kunci | Keterangan |
|---|---|
| `parking_data_v2`, `parking_session_status` | Data lokasi dan sesi wisuda |
| `parking_accounts` | Sekarang berisi hash, bukan password polos |
| `parking_user` (sessionStorage) | Sekarang berisi `id` dan waktu berakhir |
| `parking_history` | **Baru**: riwayat lokasi |
| `parking_activity` | **Baru**: log aktivitas |
| `parking_consent` | **Baru**: pilihan persetujuan |
| `parking_login_guard` | **Baru**: pembatas login |
| `parking_support`, `parking_internal` | Untuk chat (tidak aktif) |
| `parking_reports`, `parking_notices` | Tidak dibaca lagi oleh aplikasi |

---

## 5. Catatan di `perubahan.md` repo yang tidak cocok dengan kode

| Tertulis di catatan | Kondisi kode |
|---|---|
| Bantuan dan chat internal berfungsi, termasuk ekspor/impor JSON | Diganti "Fitur chat belum tersedia" |
| Data pesan dan laporan lama dipindahkan otomatis | `migrateOldMessages()` tidak pernah dipanggil |
| Gedung Tujuan dikelola di halaman Lokasi, tiga contoh | Tidak ada di halaman Lokasi. `destinations.js` (5 isi) tidak dipakai |
| Parkir Terdekat memilih tujuan | Tujuan tetap Auditorium USU |
| Indikator "Perlu diperbarui" dan "Data lama" | Yang tampil teks usia ("N menit lalu") dengan warna |
| GPS menunggu persetujuan di aplikasi | Hanya izin bawaan browser, diminta langsung di Beranda, Lokasi, dan Panduan |
| Privasi memuat akun, pesan, peta OSM/Esri, dan hapus percakapan | Keempatnya tidak ada |
| Nilai waktu lama ditampilkan apa adanya | Yang tidak dikenali jadi "Belum diperbarui" dan status jadi Kosong |
| Admin biasa mengelola akun Petugas | Hanya sesuai izin dari Super Admin |
| `uji-final.mjs` berisi 23 uji, termasuk penghapusan percakapan | 20 uji, tanpa uji percakapan |
| Bundel utama 361 KB | Hasil build: 339,66 kB (ditambah peta 151,39 kB yang dimuat terpisah) |

Bagian catatan tentang hash password, otorisasi lapisan data untuk lokasi dan akun, sesi 8 jam, dan log aktivitas cocok dengan kode.

---

## 6. Hal yang perlu dicek

### Penting
- **Fitur lapor dan pesan hilang dari sisi pengguna.** Kalau penonaktifan ini memang sengaja (menunggu database), sebaiknya tulis di catatan. Menu Bantuan dan Pesan masih tampil.
- **Pesan dan laporan lama tidak terlihat.** Datanya masih ada di `parking_reports` dan `parking_notices`, tetapi tidak ditampilkan.
- **Kode chat rusak kalau diaktifkan lagi.** `utils/chat.js` tidak punya `isThread`, `mergeThreads`, `parseImport`, dan `exportText`, dan `config.js` tidak punya `IMPORT_MAX_BYTES`. Build `InternalChat`, `SupportChat`, dan `useUnread` gagal. `npm run build` sekarang lolos hanya karena file itu tidak di-import dari aplikasi.
- **Login butuh HTTPS atau localhost.** Membuka lewat alamat IP dengan HTTP (misalnya tes dari HP di Wi-Fi yang sama) tidak bisa login.
- **Halaman Privasi belum lengkap.** Akun, hash password, sesi, riwayat (memuat nama), log aktivitas, pembatas login, dan tile OSM/Esri di form lokasi tidak disebut.

### Kecil
- Kolom "Catatan" di form status dibatasi 200 karakter, padahal validasinya 500.
- README masih menyebut peta skematis dan `App.css`, belum menyebut fitur baru, dan bagian penyimpanan serta reset sudah tidak tepat.
- Tidak dipakai: `StatusInfo.jsx`, `ParkingMap.jsx`, `useUnread.js`, `destinations.js`, `hero.png`, ekspor `parkingStatus`, dan label log `destination_save`/`destination_delete`.
- Keamanan hanya di sisi browser. Sesi dan data tetap bisa diubah lewat alat pengembang.
- Password demo (`admin123`, `petugas123`) masih ada di kode sumber dan README.

---

## 7. Hasil pengecekan (14 Desember 2026)

| Pengecekan | Hasil |
|---|---|
| `npm run lint` | Bersih |
| `npm run build` | Berhasil |
| `npm test` | 31 uji lulus (11 + 20) |
| Buka halaman di Chromium, lebar 360 px | Halaman pengunjung, admin, dan petugas tampil, tanpa error JavaScript dan tanpa scroll horizontal |
| Login `admin` dan `petugas1` | Berhasil, tidak ada `admin123` di localStorage |
| HTTP selain localhost | Peringatan HTTPS tampil di Login |

Belum diuji: peta dan tile asli (akses luar diblokir saat uji), GPS di perangkat nyata, unggah foto, dan klik satu per satu semua tombol.
