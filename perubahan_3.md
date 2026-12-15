# Perubahan Parkir USU (versi 3)

Perbandingan antara **zip** (`parkir-USU-main_1.zip`) dan **XML** (`repomix-output.xml` terbaru).

Catatan: `package-lock.json` tidak ikut dibandingkan karena tidak ada di repomix. `hero.png` dan file biner lain hanya bisa dicek lewat daftar path.

## Ringkasan

| Kategori | Jumlah |
|---|---|
| File baru | 4 |
| File dihapus | 1 |
| File diubah (isi berubah) | 14 |
| File yang hanya beda baris kosong di awal atau akhir file | 20 |

Garis besarnya:

1. **Fitur notifikasi untuk petugas.** Setiap kali admin mengubah akun petugas, petugas dapat notifikasi di aplikasi dan di database.
2. **Halaman akun petugas.** Petugas bisa mengganti password sendiri.
3. **Log aktivitas admin** punya filter kategori, pilihan jumlah per halaman, dan tidak lagi dibatasi 300 data.
4. **Kartu lokasi di dashboard admin** diganti dua tombol (Ubah status dan Riwayat), dan form status punya tombol Batal.
5. **Input koordinat manual** di peta lokasi dihapus.

Semua perubahan ini mengikuti arsitektur Supabase yang sudah ada di zip. Zip sudah memakai Supabase, jadi tidak ada perubahan di sisi koneksi database.

---

## 1. File baru (4)

| File | Fungsi |
|---|---|
| `src/context/NotificationContext.jsx` | Provider dan hook `useNotifications()`. Memuat notifikasi milik user yang sedang login dari tabel `notifications` Supabase, mendengarkan perubahan realtime (`postgres_changes`), dan menyediakan `items`, `remove(id)`, dan `clear()`. Kalau gagal, pesan error masuk ke console dan fungsi mengembalikan `false` |
| `src/pages/officer/OfficerNotifications.jsx` | Halaman `/officer/notifications`. Menampilkan daftar notifikasi (judul, isi, waktu), tombol Hapus per item, dan tombol "Hapus semua" dengan dialog konfirmasi. Kalau penghapusan gagal, muncul pesan "Notifikasi gagal dihapus. Coba lagi." |
| `src/pages/officer/OfficerAccount.jsx` | Halaman `/officer/account`. Menampilkan nama dan username (hanya baca) dan form ganti password. Validasi: password baru 6 sampai 128 karakter, konfirmasi harus sama, dan tidak boleh sama dengan password saat ini |
| `supabase/notifikasi.sql` | Skrip SQL untuk database. Isinya dijelaskan di bagian 4 |

## 2. File dihapus (1)

| File | Catatan |
|---|---|
| `src/assets/hero.png` | Gambar bawaan template Vite. Tidak ada kode yang memakainya |

---

## 3. File yang diubah (14)

### Konfigurasi
- **`eslint.config.js`**: `useNotifications` ditambahkan ke daftar `allowExportNames` aturan `react-refresh/only-export-components`.

### Autentikasi
- **`context/AuthContext.jsx`**: tambah fungsi `changePassword(current, next)` yang dibagikan lewat context.
  - Langkah 1: memverifikasi password lama dengan `signInWithPassword`. Kalau salah, muncul "Password saat ini tidak sesuai."
  - Langkah 2: mengganti password lewat `supabase.auth.updateUser`. Kalau ditolak, muncul "Password baru ditolak. Coba password lain."
  - Langkah 3: mencatat aktivitas `password_change` ke log. Kalau sesi sudah habis, muncul "Sesi berakhir. Login kembali."
- **`pages/admin/AdminUsers.jsx`**: field "Peran" dihapus dari form akun. Sebelumnya field ini hanya punya satu pilihan ("Petugas") dan hanya muncul saat tambah akun, jadi tidak ada fungsi yang hilang.

### Petugas
- **`layouts/OfficerLayout.jsx`**
  - Layout dibungkus `NotificationProvider`, dan isi lamanya jadi komponen `OfficerShell`.
  - Menu petugas bertambah: **Notifikasi** (dengan badge jumlah notifikasi) dan **Akun**, di antara Dashboard dan Keluar.
- **`components/Navbar.jsx`**: tambah fungsi `renderLabel`. Item menu yang punya `badge` lebih dari 0 menampilkan lencana merah dengan angka (maksimal "99+") dan `aria-label` "N notifikasi". Berlaku untuk item link maupun tombol.
- **`routes/AppRoutes.jsx`**: dua route baru di area petugas, yaitu `/officer/notifications` dan `/officer/account`.

### Admin
- **`pages/admin/AdminDashboard.jsx`**
  - Kartu tiap lokasi diekstrak jadi komponen `LocationCard`. Komponen lama `History` dihapus.
  - Dua `<details>` lama (Ubah status dan Riwayat) diganti dua tombol bergaya tab yang saling menggantikan. Hanya satu panel terbuka pada satu waktu, dengan `aria-expanded`.
  - Setelah status berhasil disimpan, panel menutup sendiri dan pesan sukses tampil di kartu.
- **`components/StatusForm.jsx`**: dua properti baru, `onSaved` dan `onCancel`.
  - Kalau `onSaved` ada dan simpan berhasil, form memanggilnya (dan tidak menampilkan pesan sendiri).
  - Kalau `onCancel` ada, muncul tombol **Batal** yang mengembalikan isi form ke kondisi awal. Tombol Simpan dan Batal sekarang berdampingan.
  - Petugas tidak terdampak, karena dashboard petugas tidak memakai dua properti ini.
- **`components/HistoryList.jsx`**: tombol "Tampilkan lebih banyak" diberi jarak atas (`mt-3`).
- **`components/LocationPicker.jsx`**
  - **Input koordinat manual dihapus** (kolom Lintang dan Bujur serta tombol "Pakai koordinat"), termasuk fungsi `useManual` dan import `isValidPoint`.
  - Teks bantuan sekarang mengingatkan untuk menekan Simpan setelah memindahkan titik.
  - Pesan kalau gambar peta gagal dimuat tidak lagi menyebut koordinat manual. Isinya sekarang "Periksa koneksi internet lalu muat ulang halaman."
  - Sisanya sama: klik peta dan tombol "Pakai lokasi saya".
- **`pages/admin/AdminActivity.jsx`** (ditulis ulang sebagian)
  - Filter kategori berupa tombol: Semua, Akses, Status parkir, Sesi wisuda, Lokasi, dan Akun. Setiap tombol menampilkan jumlah aktivitasnya.
  - Pilihan "Tampilkan" per halaman: 10, 25, 50, atau Semua. Bawaannya 25.
  - Ada teks "Menampilkan X–Y dari Z aktivitas" dan navigasi Sebelumnya, Berikutnya, dan "Halaman N dari M" kalau lebih dari satu halaman.
  - Teks pengantar tidak lagi menyebut "maksimal 300 aktivitas terbaru".
- **`utils/activity.js`**
  - Batas `ACTIVITY_LIMIT = 300` dihapus. Data sekarang diambil bertahap per 1.000 baris sampai semua habis.
  - Aksi baru `password_change` dengan label "Ganti password".
  - Ada `CATEGORIES` (pengelompokan aksi ke lima kategori) dan fungsi `categoryOf(action)`. Aksi yang tidak masuk kategori manapun dihitung sebagai `other` (hanya muncul di "Semua").

---

## 4. Isi `supabase/notifikasi.sql`

Skrip ini **harus dijalankan manual** di SQL Editor Supabase. Isinya:

| Bagian | Fungsi |
|---|---|
| Tabel `notifications` | Kolom: `id`, `user_id` (mengacu ke `profiles`, ikut terhapus kalau profil dihapus), `title`, `body`, `created_at`. Ada indeks per user dan waktu |
| Row Level Security | Petugas hanya bisa **melihat** dan **menghapus** notifikasi miliknya sendiri. Hanya admin yang bisa **menambah** notifikasi. Tidak ada kebijakan update |
| Trigger `profiles_notify` | Otomatis membuat notifikasi saat admin mengubah **nama**, **username**, atau **lokasi tugas** petugas. Kalau lokasi tugas dikosongkan, pesannya "Lokasi tugas Anda dihapus oleh Admin." Tidak ada notifikasi kalau petugas mengubah datanya sendiri |
| Trigger `auth_password_notify` | Notifikasi "Password diubah" saat admin mengganti password petugas. Tidak aktif kalau petugas mengganti sendiri |
| Realtime | Tabel `notifications` ditambahkan ke publikasi `supabase_realtime`, supaya notifikasi muncul tanpa refresh |

---

## 5. File yang hanya beda baris kosong (20)

Isinya tidak berubah. Yang berbeda hanya baris kosong di awal atau akhir file (biasanya karena baris terakhir tidak diakhiri newline).

`.gitignore`, `public/favicon.svg`, `scripts/uji-final.mjs`, `scripts/uji-tahap2.mjs`, `src/App.jsx`, `src/components/CrudManager.jsx`, `src/components/PhotoInput.jsx`, `src/config.js`, `src/context/ParkingContext.jsx`, `src/data/parkingData.js`, `src/data/userData.js`, `src/layouts/AdminLayout.jsx`, `src/lib/supabase.js`, `src/main.jsx`, `src/routes/ProtectedRoute.jsx`, `src/utils/accounts.js`, `src/utils/id.js`, `src/utils/validate.js`, `vercel.json`, `vite.config.js`.

Dua di antaranya (`scripts/uji-tahap2.mjs` dan `src/context/ParkingContext.jsx`) kehilangan satu baris kosong di baris pertama.

---

## 6. Yang tidak berubah

- `OfficerDashboard.jsx`, `AdminParking.jsx`, dan semua halaman pengunjung tidak berubah.
- `package.json` tidak berubah, jadi tidak ada dependensi baru dan `npm install` tidak perlu dijalankan ulang.
- `vercel.json` dan konfigurasi Supabase di `src/lib/supabase.js` tidak berubah.
- `README.md` **belum diperbarui**. Isinya belum menyebut notifikasi, halaman Akun petugas, atau cara menjalankan `notifikasi.sql`.

## 7. Hal yang perlu dicek

- **Jalankan `notifikasi.sql` di Supabase dulu.** Kalau belum, halaman Notifikasi petugas akan error saat memuat data, dan lencana di menu tidak muncul.
- **Skema dasar tidak ada di repo.** Skrip ini mengacu ke tabel `profiles` dan `parking_locations`, serta kolom `parking_id`. Zip tidak punya folder `supabase/`, jadi skema tabel dasar (`profiles`, `parking_locations`, `activity_logs`, dan seterusnya) tidak terdokumentasi di repo. Simpan juga skrip SQL-nya supaya database bisa dibuat ulang.
- **Trigger password butuh hak khusus.** `auth_password_notify` dipasang pada tabel `auth.users`. Di SQL Editor Supabase biasanya bisa, tapi perlu dites dengan mengganti password petugas dari akun admin.
- **Notifikasi untuk admin tidak ada.** Fitur ini hanya untuk petugas. Perubahan oleh admin ke akun admin lain tidak dinotifikasi.
- **Halaman Pesan admin sudah tidak ada** di kedua versi (tidak ada `AdminMessages.jsx`). Jadi notifikasi otomatis ini satu-satunya jalur info dari admin ke petugas, dan admin tidak bisa mengirim pesan bebas.
- **Koordinat manual hilang.** Kalau peta gagal dimuat (jaringan memblokir OpenStreetMap atau Esri), admin sekarang tidak punya jalan lain untuk menandai titik lokasi, selain tombol "Pakai lokasi saya".
- **Log tanpa batas.** Karena batas 300 dihapus, tiap kali halaman Log Aktivitas dibuka semua data diambil dan difilter di browser. Kalau log sudah ribuan baris, halaman bisa melambat.
- Gue membandingkan dari isi file saja dan tidak menjalankan aplikasinya atau SQL-nya, jadi perilaku di browser dan di Supabase belum diuji.
