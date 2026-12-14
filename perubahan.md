# Perubahan Parkir USU

Perbandingan antara **versi asli** (`parkir-USU-main.zip`) dan **versi yang sudah diubah** (`repomix-output.xml`).

Catatan: `package-lock.json` tidak ada di repomix, jadi tidak ikut dibandingkan. File biner (`hero.png`, `react.svg`, `vite.svg`) hanya bisa dicek lewat daftar path.

## Ringkasan

| Kategori | Jumlah |
|---|---|
| File baru | 17 |
| File dihapus | 6 |
| File diubah | 31 (5 di antaranya cuma beda baris kosong di akhir file, 1 lagi cuma komentar) |

Garis besarnya ada lima:

1. Fitur admin bertambah: kelola lokasi, kelola akun, dan pesan/laporan.
2. Fitur petugas bertambah: form status lengkap, foto lokasi, lapor ke admin, dan pesan dari admin.
3. Jarak lokasi sekarang dihitung dari GPS pengguna dan bukan lagi angka tetap. Detail lokasi dapat tombol Google Maps dan pratinjau satelit.
4. Tampilan ganti total: tema warna hijau-krem sendiri dengan class komponen (`btn`, `card`, `field`) dan fokus pada aksesibilitas.
5. Data tersimpan di localStorage dengan sinkronisasi antar-tab. Sesi login pindah ke sessionStorage.

---

## 1. File baru (17)

### Komponen (`src/components/`)
| File | Fungsi |
|---|---|
| `BackLink.jsx` | Link "kembali" yang dipakai di Login dan Detail Lokasi |
| `CrudManager.jsx` | Komponen generik untuk tambah/ubah/hapus data (form, daftar, konfirmasi hapus). Dipakai halaman Lokasi dan Akun admin |
| `Distance.jsx` | Menampilkan jarak ke lokasi parkir dari posisi pengguna (m atau km, plus akurasi GPS) |
| `LocationPicker.jsx` | Peta Leaflet untuk menandai titik lokasi. Ada layer Peta (OpenStreetMap) dan Satelit (Esri). Titik awal di area kampus |
| `ParkingPhoto.jsx` | Foto lokasi di kartu. Kalau belum ada foto, tampil placeholder "Foto belum tersedia" |
| `PhotoInput.jsx` | Input unggah foto, dikompres otomatis |
| `StatusForm.jsx` | Form ubah status: mobil/motor, jumlah kendaraan, alasan ditutup, catatan |
| `StatusInfo.jsx` | Tombol dan dialog "Lihat arti status". **Belum dipakai di mana pun** (tidak ada yang meng-import) |
| `StatusList.jsx` | Daftar arti tiap status. Dipakai di halaman Panduan Akses (dan di `StatusInfo`) |
| `VehicleStatus.jsx` | Blok status mobil dan motor yang dipakai bersama di banyak halaman |

Detail perilaku komponen yang baru:
- **`CrudManager`**: form terbuka di atas daftar dan halaman otomatis scroll ke atas. Hapus meminta konfirmasi `window.confirm`. Ada pesan error di form dan pesan "Belum ada data." kalau kosong. Field `role` hanya muncul saat tambah akun (peran tidak bisa diubah), dan `parkingId` hanya muncul untuk petugas.
- **`LocationPicker`**: klik peta untuk menaruh titik, ada tombol "Pakai lokasi saya", dan penanda berupa lingkaran merah.
- **`PhotoInput`**: tombol "Pilih foto" atau "Ganti foto" dan "Hapus foto" (dengan konfirmasi). Kalau file tidak bisa dibaca, muncul pesan "Foto tidak bisa dibaca."
- **`StatusForm`**: field "Alasan ditutup" hanya muncul kalau salah satu status "Ditutup". Form otomatis ikut berubah saat data lokasi berubah (misalnya dari tab lain).
- **`VehicleStatus`**: menampilkan "Bisa dipakai" atau "Tidak bisa dipakai", jumlah kendaraan (±), alasan ditutup, dan catatan.

### Hook dan util
| File | Fungsi |
|---|---|
| `hooks/useUserLocation.js` | Ambil lokasi pengguna lewat `watchPosition`. Butuh HTTPS atau localhost, dan pesan error-nya sudah dalam bahasa Indonesia |
| `utils/geo.js` | `distanceMeters` (rumus Haversine), `mapsUrl` (link rute Google Maps), `embedUrl` (pratinjau satelit) |
| `utils/image.js` | `resizeImage`: foto diperkecil maksimal 800px dan dikompres JPEG 0.7 |
| `utils/validate.js` | `validateParking`, `validateUser`, `validateStatus` |

### Halaman admin baru
| File | Fungsi |
|---|---|
| `pages/admin/AdminParking.jsx` | Kelola lokasi parkir (nama, titik di peta, petunjuk akses, foto) |
| `pages/admin/AdminUsers.jsx` | Kelola akun admin dan petugas, termasuk lokasi tugas petugas |
| `pages/admin/AdminMessages.jsx` | Kirim pesan ke petugas (atau ke semua), dan kelola laporan dari petugas |

## 2. File dihapus (6)

| File | Catatan |
|---|---|
| `src/pages/admin/AdminLogin.jsx` | Sebelumnya juga tidak dipakai di route. Login sudah disatukan di `/login` |
| `src/pages/officer/OfficerLogin.jsx` | Sama seperti di atas |
| `src/App.css` | CSS bawaan template Vite |
| `src/assets/hero.png`, `react.svg`, `vite.svg` | Aset bawaan template Vite |

---

## 3. File yang diubah

### Konfigurasi dan dependensi
- **`package.json`**: tambah dependensi `leaflet` `1.9.4`.
- **`eslint.config.js`**: tambah aturan `react-refresh/only-export-components` dengan pengecualian `useAuth` dan `useParking`.
- **`index.html`**: `lang="en"` jadi `lang="id"`.
- **`.gitignore`, `README.md`, `vite.config.js`, `src/App.jsx`, `public/favicon.svg`**: hanya beda baris kosong di akhir file. Isinya tidak berubah.
- **`leaflet`** ditulis dengan versi pasti (`1.9.4`, tanpa `^`), berbeda dengan dependensi lain yang pakai `^`.

### Data
- **`data/parkingData.js`**
  - Hapus `distance` dan `walkingTime` (angka tetap). Diganti koordinat `lat` dan `lng`.
  - Status awal semua lokasi jadi `"empty"`. Sebelumnya campuran `available`, `almost_full`, dan `full`.
  - `officer` awal jadi `"Belum ada"` (sebelumnya "Petugas 1" dst.). `updatedAt` awal jadi `"Belum diperbarui"` (sebelumnya `"08:00"`).
- **`data/userData.js`**: fungsi `authenticateUser` dihapus. Logika login pindah ke `AuthContext`. Isi akun tidak berubah.

### State dan autentikasi
- **`main.jsx`**: urutan provider dibalik. Sekarang `ParkingProvider` di luar dan `AuthProvider` di dalam, karena `AuthContext` kini memakai `useParking`.
- **`context/AuthContext.jsx`**
  - Daftar akun disimpan di localStorage (`parking_accounts`), jadi akun yang ditambah admin tidak hilang saat reload.
  - Sesi login pindah dari localStorage ke **sessionStorage**, dan yang disimpan hanya `id`. Hasilnya login hilang saat tab ditutup dan password tidak ikut tersimpan di sesi.
  - Objek `user` tidak lagi membawa password.
  - Tambah `users`, `saveUser`, dan `deleteUser`. Akun sendiri tidak bisa dihapus, dan hanya admin yang boleh mengelola akun.
  - Sinkronisasi antar-tab lewat event `storage`.
- **`context/ParkingContext.jsx`**
  - Kunci penyimpanan ganti ke `parking_data_v2`, ditambah `parking_reports` dan `parking_notices`.
  - `updateParkingStatus(id, values, user)`: signature berubah. Sekarang bisa mengubah mobil dan motor sekaligus, dengan validasi lewat `validateStatus`. Admin boleh mengubah semua lokasi dan tidak terikat sesi wisuda, sedangkan petugas hanya boleh di lokasinya dan hanya saat sesi aktif.
  - Waktu pembaruan sekarang tanggal dan jam lengkap (sebelumnya hanya jam, `HH:mm`).
  - Fungsi baru: `updateParkingPhoto`, `sendReport`, `sendNotice`, `deleteNotice`, `toggleReport`, `deleteReport`, `saveParking`, `deleteParking`.
  - `resetParkingData(user)` hanya untuk admin. Reset lama memuat ulang `parkingData` awal. Reset baru hanya mengosongkan status (mobil dan motor jadi `empty`) dan menghapus jumlah, alasan, dan catatan. Kolom `officer` diisi nama admin dan `updatedAt` diisi waktu saat itu. Lokasi hasil tambahan, koordinat, dan foto tetap ada.
  - Pembacaan data tersimpan: setiap lokasi digabung dengan data awal berdasarkan `id`, jadi data lama otomatis dapat `lat` dan `lng`. Lokasi yang belum pernah diperbarui dipaksa ke `empty`. Daftar kosong tidak lagi dianggap rusak, jadi kalau admin menghapus semua lokasi, hasilnya tetap kosong setelah reload (sebelumnya otomatis kembali ke data awal).
  - Pengecekan lama dihapus: "status tidak berubah" dan validasi `vehicleType`. Digantikan oleh `validateStatus`.
  - Ada `alert` kalau penyimpanan penuh (karena foto disimpan sebagai base64).
  - Sinkronisasi antar-tab.

### Routing
- **`routes/AppRoutes.jsx`**
  - Route `/parking/map` dihapus.
  - Route admin baru: `/admin/parking`, `/admin/users`, `/admin/messages`.
  - Komentar dirapikan dan format JSX dipadatkan.
- **`routes/ProtectedRoute.jsx`**: hanya komentar yang diubah ("Jika belum login" jadi "Belum login", dan sejenisnya), ditambah baris kosong di akhir file.

### Layout dan navbar
- **Ketiga layout**: wrapper `min-h-screen bg-gray-50` jadi `min-h-dvh bg-paper`, dan `min-h-screen` dilepas dari `<main>`.
- **`layouts/AdminLayout.jsx`**: menu bertambah jadi Lokasi, Akun, dan Pesan (dengan badge jumlah laporan yang belum selesai). Setelah logout diarahkan ke `/login` (sebelumnya `/admin/login`).
- **`layouts/OfficerLayout.jsx`**: setelah logout ke `/login` (sebelumnya `/officer/login`). Tombol Keluar diberi `exit: true`.
- **`layouts/VisitorLayout.jsx`**: menu "Login" diganti "Halaman Awal". Layout memanggil `useUserLocation()` dan membagikannya lewat `Outlet context`.
- **`components/Navbar.jsx`**: ditulis ulang.
  - Navbar desktop berwarna hijau (`bg-brand`).
  - Mobile punya judul di atas dan navigasi bawah dengan target sentuh minimal 44px.
  - Dukungan ikon (`item.icon`) dihapus, jadi menu hanya teks. Item aktif di desktop berlatar putih, yang tidak aktif berteks putih.
  - Judul navbar desktop berubah dari `<h1>` ke `<p>`, karena setiap halaman sekarang punya `<h1>` sendiri.
  - Tombol keluar punya gaya tersendiri.

### Halaman pengunjung
- **`Welcome.jsx`** (selain ganti style): kartu penjelasan "Temukan Lokasi Parkir Anda" (yang menyebut lima lokasi) **dihapus**. Teks pengantar diperpendek jadi "Informasi lokasi parkir selama kegiatan wisuda Universitas Sumatera Utara."
- **`Home.jsx`**: ringkasan "Tersedia" sekarang menghitung `empty` dan `available`. Kartu ringkasan ganti warna. Tombol "Lihat Semua" jadi tombol outline.
- **`ParkingList.jsx`**: judul jadi `<h1>`, dan ada pesan "Belum ada lokasi parkir." kalau kosong.
- **`ParkingDetail.jsx`**
  - Kotak jarak dan waktu jalan kaki diganti jarak garis lurus dari posisi pengguna.
  - Tombol "Arahkan via Google Maps".
  - Pratinjau satelit lewat iframe Google Maps.
  - Memakai `VehicleStatus` dan `BackLink`.
  - Judul halaman: sebelumnya "Detail Lokasi Parkir" ditambah nama lokasi, sekarang `<h1>` berisi nama lokasi saja. Ada sisa `<h1></h1>` kosong di versi asli yang ikut hilang.
  - Label "Petugas:" jadi "Pembaruan oleh:". Import `Navigate` yang tidak terpakai dihapus.
- **`AccessGuide.jsx`**: langkah penggunaan jadi data array yang di-render dengan `<ol>`. Keterangan status (sebelumnya 3 blok manual: Tersedia, Hampir Penuh, Penuh) diganti `StatusList` yang memuat 5 status. Daftar lokasi tampil dengan jarak. Teks "lima pilihan" dan "perkiraan waktu berjalan kaki" dihapus.
- **`ParkingMap.jsx`**: **denah skematis dihapus**. Isinya sekarang daftar lokasi dengan status dan keterangan status. **Route-nya dihapus, jadi halaman ini tidak bisa dibuka** (file masih ada).

### Halaman login dan sambutan
- **`Login.jsx`** dan **`Welcome.jsx`**: ganti ke style baru (`btn`, `card`, `field`, `min-h-dvh`). Judul jadi "Login Parkir USU" dan "Parkir USU" (sebelumnya "Parking USU"). Pesan error pakai `role="alert"`. Link kembali pakai `BackLink`.

### Dashboard
- **`AdminDashboard.jsx`**
  - Setiap lokasi kini punya form "Ubah status" (`StatusForm`) di dalam `<details>`, jadi admin bisa mengubah status langsung.
  - Kartu "Tidak Bisa Dipakai" menghitung lokasi yang mobil dan motornya sama-sama `full` atau `closed`.
  - `resetParkingData` dipanggil dengan `user`. Teks konfirmasi reset diganti jadi "diubah menjadi Kosong".
  - Jarak "... meter dari titik acuan" di tiap lokasi dihapus.
  - Tampilan memakai style baru. Warna tombol konfirmasi dipindah ke objek `confirmClass`.
- **`OfficerDashboard.jsx`**
  - Dua dropdown status lama diganti `StatusForm` (lengkap dengan jumlah, alasan, dan catatan).
  - Tambah kotak "Pesan dari admin", bagian "Foto lokasi" (unggah foto), dan form "Lapor masalah ke admin".
  - Kartu "Lokasi Tugas Anda" dan info jarak/waktu jalan kaki dihapus. Label "Diperbarui oleh" jadi "Pembaruan oleh".
  - Tidak ada lagi `window.alert` untuk error status. Pesan sukses atau gagal tampil di dalam form.
  - Banner sesi berakhir diperpendek, dan form dikunci (`disabled`) saat sesi berakhir.
  - Pesan kalau belum punya lokasi tugas dibuat lebih singkat.

### Komponen yang dipakai bersama
- **`ParkingCard.jsx`**: tambah foto lokasi, jarak dari posisi pengguna, dan `VehicleStatus`. Tombol "Lihat Detail" memakai class `btn`.
- **`StatusBadge.jsx`**: konfigurasi dipindah ke luar komponen. Tambah dua status baru, **`empty` ("Kosong")** dan **`closed` ("Ditutup")**. Warna ganti ke palet yang kontrasnya lebih tinggi.

### Gaya global
- **`index.css`** (dari 1 baris jadi ±100 baris)
  - Tema `@theme` dengan warna kustom: `brand`, `paper`, `sand`, `mist`, `ink`, `muted`, `danger`, dan lain-lain.
  - Style dasar: kursor pointer pada elemen interaktif, warna placeholder, dan outline `:focus-visible`.
  - Tombol `disabled` otomatis abu-abu (`gray-200`) dengan teks gelap.
  - Class komponen: `.btn` (+ `-primary`, `-outline`, `-neutral`, `-danger`, `-warn`), `.card`, dan `.field`.

---

## 4. Status

Sistem status parkir berubah dari 3 menjadi 5:

| Sebelum | Sesudah |
|---|---|
| Tersedia | **Kosong** (baru) |
| | Tersedia |
| Hampir Penuh | Hampir Penuh |
| Penuh | Penuh |
| | **Ditutup** (baru, wajib isi alasan) |

Status dikelompokkan jadi "bisa dipakai" (Kosong, Tersedia, Hampir Penuh) dan "tidak bisa dipakai" (Penuh, Ditutup).

## 5. Hal yang perlu dicek

- Jalankan `npm install` karena ada dependensi baru (`leaflet`).
- `StatusInfo.jsx` dan `ParkingMap.jsx` sekarang tidak terpakai (tidak di-import atau tidak punya route). Hapus kalau memang tidak dipakai lagi.
- Data lama di browser: kunci `parking_data` diganti `parking_data_v2`, dan sesi login lama di localStorage tidak terbaca lagi. Pengguna harus login ulang.
- Foto disimpan sebagai base64 di localStorage, jadi bisa cepat penuh. Aplikasi hanya memunculkan `alert` kalau itu terjadi.
- Jarak dan pratinjau peta butuh internet (Google Maps embed, tile OpenStreetMap dan Esri). Geolokasi butuh HTTPS atau localhost.
- Aturan validasi baru: nama lokasi tidak boleh kembar, titik peta wajib, password akun minimal 6 karakter, username harus unik, petugas wajib punya lokasi tugas, jumlah kendaraan harus bilangan bulat minimal 0.
- Akun bawaan (admin dan petugas1 sampai petugas5) tidak berubah, termasuk passwordnya.
- Akun dan password masih tersimpan polos di localStorage (`parking_accounts`). Wajar untuk simulasi, tapi bukan untuk produksi.

---

# Tahap 1: Komunikasi, Rekomendasi, Riwayat, dan Performa (14 Desember 2026)

Tetap tanpa backend. Tidak ada dependensi baru.

## Fitur baru
- **Bantuan** (`/support`): percakapan Pengguna dengan Admin (subjek, 7 kategori, status Menunggu / Sedang ditangani / Selesai). "Tutup & Hapus Percakapan" meminta konfirmasi, menyediakan salin teks, lalu menghapus permanen tanpa arsip.
- **Chat internal** Admin dengan Petugas (`/officer/messages`, `/admin/messages`): chat per petugas dan grup semua petugas, penanda belum dibaca, hapus manual dengan konfirmasi. Grup hanya bisa dihapus Admin.
- **Ekspor/impor JSON** untuk kedua jenis chat, dengan validasi struktur dan penggabungan berdasarkan ID.
- **Parkir Terdekat** (`/recommend`): tujuan dan jenis kendaraan, jarak Haversine (garis lurus), lokasi Penuh/Ditutup dikecualikan beserta alasannya.
- **Gedung Tujuan**: dikelola di halaman Lokasi (Admin). Tiga contoh awal berlabel belum diverifikasi; titiknya disalin dari titik parkir.
- **Riwayat** per lokasi (Admin) dan pembaruan terakhir (Pengunjung).
- **Indikator kesegaran**: 0-15 menit Baru diperbarui, >15-30 Perlu diperbarui, >30 Data lama. Ambang ada di `src/config.js`.

## Perubahan pada fitur lama
- "Pesan dari admin" dan "Lapor masalah ke admin" digabung ke chat internal. Data lama dipindahkan otomatis; kunci lama dihapus setelah data baru tersimpan. Laporan tetap bisa ditandai selesai (centang "Kirim sebagai laporan masalah").
- `updatedAt` kini timestamp ISO, ditampilkan dalam WIB. Nilai teks lama ditampilkan apa adanya.
- Ubah data lokasi dan foto masuk riwayat tetapi tidak memperbarui waktu status.

## Keputusan teknis
- `src/utils/store.js`: cache memori per kunci; tulis hanya saat ada tindakan dan isi berubah; gagal simpan tidak mengubah data lama; data tidak valid dicadangkan ke `<kunci>__rusak`.
- Kunci baru: `parking_history`, `parking_destinations`, `parking_support`, `parking_internal`.
- Riwayat dibatasi 100 entri per lokasi. Kirim ulang identik dalam 60 detik diabaikan.
- Leaflet dimuat hanya saat form peta dibuka (bundel utama 456 KB menjadi 335 KB).
- Foto tetap JPEG 0,7 maksimal 800 px, ditambah latar putih, batas file 15 MB, lazy load, dan penanganan gambar gagal.
- Pergeseran GPS di bawah 10 m tidak merender ulang daftar.
- Debounce tidak ditambahkan karena belum ada fitur pencarian.

## Batasan
- Data hanya ada di browser masing-masing. Pesan **tidak** terkirim otomatis ke perangkat lain.
- Siapa pun yang memakai browser yang sama dapat membaca chat di dalamnya.
- Penghapusan lokal tidak menghapus file JSON yang sudah diekspor atau data di perangkat lain. Mengimpor file lama memunculkannya lagi.
- Jumlah kendaraan dan koordinat tidak diverifikasi.

---

# Tahap 2: Keamanan, Privasi & Persetujuan, dan Pengujian (14 Desember 2026)

Tetap tanpa backend dan tanpa dependensi baru. Semua hasil tahap 1 dipertahankan.

## Keamanan
- **Dua tingkat Admin.** Super Admin: semua akun, sesi wisuda, reset status, log aktivitas. Admin: lokasi, akun Petugas, pesan, laporan; mengubah nama dan password dirinya sendiri. Akun lama tanpa tingkat dimigrasikan otomatis: admin pertama menjadi Super Admin, sisanya Admin. Super Admin terakhir tidak bisa dihapus atau diturunkan.
- **Hak akses ditegakkan di lapisan data** (`ParkingContext`, `AuthContext`, `useChats`) memakai pelaku dari sesi (`utils/accounts.js`), bukan objek `user` kiriman pemanggil. Petugas hanya dapat mengubah lokasi tugasnya dan hanya memakai percakapannya sendiri dan grup.
- **Sesi**: `sessionStorage` hanya berisi id akun dan waktu berakhir (8 jam). Berakhir otomatis, dihapus saat logout, dan akun yang dihapus langsung kehilangan akses.
- **Kata sandi**: PBKDF2-SHA256 (150.000 iterasi) dengan salt unik per akun lewat Web Crypto (`utils/crypto.js`). Akun lama dan akun awal dimigrasikan saat aplikasi dibuka. Kata sandi tidak masuk log dan tidak ada ekspor akun. Pembatas login: 5 kali gagal mengunci 30 detik.
- **Validasi** (`utils/validate.js`, `utils/chat.js`): username, panjang nama dan catatan, jumlah kendaraan 0-99999, koordinat, kategori, format foto, karakter kontrol, dan struktur serta ukuran data impor. Tidak ada `innerHTML`; teks di-escape React.
- **Log aktivitas** (`parking_activity`, maksimal 300 entri, halaman `/admin/activity`, khusus Super Admin): login, login gagal, logout, status, lokasi, gedung tujuan, sesi wisuda, reset, akun, hak akses.

## Privasi & Persetujuan
- Tab **Privasi** (`/privacy`) dari navigasi pengunjung, Halaman Awal, dan Login. Isinya hasil audit kode: akun, GPS, pesan dan laporan, data operasional, pratinjau Google Maps, peta OpenStreetMap/Esri di form Admin dan Petugas, serta pilihan persetujuan.
- Dua pemrosesan opsional, masing-masing punya pilihan sendiri dan tidak dicentang otomatis: **GPS** dan **Pratinjau Google Maps**. Sebelumnya GPS diminta otomatis di semua halaman pengunjung dan iframe Google dimuat tanpa persetujuan; keduanya kini menunggu persetujuan.
- GPS hanya diminta setelah pengguna menekan Setuju di halaman yang menampilkan jarak. Jika ditolak atau ditarik, pengambilan dihentikan dan hanya jarak yang nonaktif; Terdekat (pilih tujuan manual) tetap jalan.
- Catatan di `parking_consent`: versi pemberitahuan, status tiap kategori (disetujui/ditolak/ditarik), waktu perubahan. Versi baru membuat pilihan lama tidak berlaku.
- Kontrol: setuju, tolak/tarik, Simpan Pilihan, hapus catatan pilihan, hapus semua percakapan Bantuan.

## Menjawab batasan dari tahap 1
- **Peta OpenStreetMap tidak bisa diperiksa di lingkungan uji**: form peta kini menampilkan peringatan saat gambar peta gagal dimuat dan menyediakan input koordinat manual. Tampilan peta asli dan GPS ponsel tetap perlu dicek di perangkat nyata.
- **Pesan tidak terkirim otomatis antarperangkat**: tidak bisa diselesaikan tanpa backend (dilarang di tahap ini). Ekspor/impor JSON dipertahankan dan keterbatasannya dijelaskan di tab Privasi.
- **Chat terbaca oleh pemakai browser yang sama**: tidak bisa dicegah oleh frontend (data ada di localStorage dan terbaca lewat alat pengembang; enkripsi dengan kunci di browser yang sama hanya kosmetik). Mitigasi: peringatan di Bantuan dan chat internal, tombol hapus percakapan di tab Privasi, hak akses per akun, dan saran memakai jendela privat atau logout di perangkat bersama.

## Pengujian
- `node scripts/uji-tahap2.mjs`: 11 uji logika (hash, migrasi, hak akses, sesi, validasi, persetujuan, log, impor chat, penyimpanan penuh, performa data simulasi).
- Uji browser (Chromium, Playwright, tidak disertakan di repo) untuk alur pengunjung, Admin, Super Admin, Petugas, kedaluwarsa sesi, pembatas login, peta gagal, dan lebar 360 px.
- Ukuran bundel utama 335 KB menjadi 358 KB.

## Batasan
- Keamanan frontend bukan autentikasi server: siapa pun yang menguasai browser dapat mengubah data, hak akses, log, dan catatan persetujuan. Log lokal bukan bukti audit.
- Di HTTP biasa (bukan HTTPS/localhost) Web Crypto tidak tersedia, sehingga kata sandi tetap tersimpan sebagai teks biasa.
- Password demo (`admin123`, `petugas123`) ada di kode sumber dan README; ganti sebelum dipakai sungguhan.
- Pembatas login mudah dilewati dengan menghapus localStorage.
- Tidak ada uji langsung yang memanggil fungsi ubah-status sebagai Petugas lain; penegakannya hanya diperiksa lewat kode dan UI.

---

# Final Fix: tiga perbaikan kritis (14 Desember 2026)

Hanya tiga masalah yang disentuh. Tidak ada fitur baru, backend, dependensi, perubahan algoritma Haversine, atau desain UI selain pesan HTTPS di halaman Login.

## 1. Keamanan password
- **Fallback teks biasa dihapus.** `makeCredential` tidak lagi mengembalikan `{ password }` tanpa Web Crypto; ia melempar galat. `verifyPassword` tidak pernah mencocokkan akun tanpa hash, dan menolak `iter` di luar 1 sampai 1.000.000 serta salt atau hash yang hilang. Perbandingan hash memakai pembanding bertahap tetap.
- **Tanpa `crypto.subtle`**: login, buat akun, dan ganti password ditolak dengan pesan "membutuhkan HTTPS atau localhost". Halaman Login menampilkan pesan yang sama. Kegagalan ini tidak dihitung sebagai percobaan login gagal.
- **Penjaga penyimpanan** (`updateAccounts` di `utils/accounts.js`): semua penulisan daftar akun menolak hasil yang masih memuat field `password`. Menambah atau menghapus akun saat ada akun belum termigrasi ditolak, sehingga teks biasa tidak bisa ikut tersimpan.
- **Migrasi tetap aman**: tanpa Web Crypto migrasi tidak menulis apa pun (data lama utuh). Akun lama yang belum termigrasi dimigrasikan otomatis saat login. Field `password` yang bukan teks dibuang tanpa menyentuh hash. Data akun (id, nama, username, peran, tingkat, lokasi tugas) tidak berubah.
- Pemeriksaan ulang hak akses dan sesi setelah hashing selesai (hashing bersifat async), jadi sesi yang habis di tengah proses menolak penyimpanan.

## 2. Otorisasi data layer
- **Pelaku selalu dari sesi** (`sessionUser()`: sesi belum kedaluwarsa dan akun masih ada). Parameter identitas dari pemanggil tidak dipercaya.
- `useChats.js` (sebelumnya paling longgar):
  - Internal: `send` mengambil nama dan id dari sesi, menolak id percakapan tidak sah, dan menolak admin menulis ke akun petugas yang tidak ada. Data tambahan pesan dibatasi hanya laporan petugas (`report`, `location`); `id`, `readBy`, `from`, `done` dari pemanggil diabaikan.
  - Internal: `removeMessage` dan `toggleDone` hanya Admin; `markRead` harus atas nama akun sesi; `importFile` menyaring sendiri percakapan yang boleh dipakai akun sesi (sebelumnya filter dikirim dari UI).
  - Bantuan: sisi admin (`send`, `setStatus`, `markRead` atas nama admin) hanya dari sesi admin; `create` hanya sebagai pengunjung; nama pengirim tidak bisa dipalsukan.
- `ParkingContext.jsx`: sesi kedaluwarsa memberi pesan "Sesi berakhir"; foto dan simpan lokasi menolak id yang tidak ada (sebelumnya mencatat riwayat untuk lokasi yang tidak ada).
- `AuthContext.jsx`: logika hak akses simpan akun dipusatkan dan dijalankan dua kali (sebelum dan sesudah hashing).

## 3. Penghapusan percakapan
- `removeMessage` dan `toggleDone` tidak lagi membuat ulang percakapan kosong yang sudah dihapus.
- Pesan terakhir yang dihapus ikut menghapus percakapan kosongnya.
- Salinan cadangan data rusak (`parking_support__rusak`, `parking_internal__rusak`) ikut disaring saat satu percakapan atau pesan dihapus, dan dihapus utuh pada "hapus semua Bantuan".
- Penghapusan satu percakapan tidak mengubah percakapan lain maupun data operasional (lokasi, riwayat, log, akun); diuji dengan membandingkan seluruh penyimpanan di luar kunci percakapan.
- Setelah muat ulang (modul dimuat ulang dari nol), percakapan yang dihapus tidak kembali.
- Pergantian akun dan logout: tidak ada data percakapan sementara yang disimpan per akun di luar localStorage; state formulir ada di komponen yang dilepas saat logout (`ProtectedRoute`). Diperiksa lewat pembacaan kode dan uji render: petugas lain tidak melihat percakapan akun sebelumnya.

## Pengujian
- `npm run lint`: bersih. `npm run build`: berhasil, bundel utama 358 KB menjadi 361 KB.
- `npm test` menjalankan dua skrip: `uji-tahap2.mjs` (11 uji, semua lulus) dan `uji-final.mjs` (23 uji, semua lulus). Uji baru memanggil fungsi data layer langsung (lewat provider yang dirender di Node) tanpa sesi, dengan sesi kedaluwarsa, akun terhapus, sebagai Petugas, dan sebagai Admin biasa. Ada juga simulasi tanpa `crypto.subtle`, muat ulang, dan render halaman.
- Kontrol: uji baru dijalankan terhadap kode lama; 16 dari 21 uji logika gagal (yang lulus hanya perilaku yang memang sudah benar), jadi uji ini memang menangkap masalahnya.
- Perubahan pendukung uji: `useStored` dan `useStorageProblem` di `utils/store.js` memberi `getServerSnapshot` agar provider bisa dirender di Node.
- Tidak diuji di browser (tidak tersedia di lingkungan ini): alur UI lengkap Stage 1 dan 2, responsivitas, dan tampilan di perangkat nyata. Fungsi Stage 1 dan 2 yang dapat diuji lewat logika (rekomendasi Haversine, validasi, riwayat, persetujuan) tidak berubah dan lulus.

## Batasan yang tidak bisa diselesaikan tanpa backend
- **Sesi bisa dipalsukan.** Sesi hanya `{ id, exp }` di `sessionStorage` tanpa tanda tangan. Siapa pun dengan alat pengembang bisa membuat sesi Admin. Penandatanganan dengan kunci di browser yang sama hanya kosmetik, jadi tidak ditambahkan.
- **Pemeriksaan hak akses hanya melindungi dari pemakaian fungsi aplikasi**, bukan dari orang yang mengedit `localStorage` langsung (akun, hash, lokasi, percakapan).
- **Bantuan tidak punya identitas.** Semua pengunjung di satu browser memakai identitas "Pengguna" dan melihat semua percakapan Bantuan. File JSON impor yang mengaku dari admin tidak bisa diverifikasi. Impor file lama dapat memunculkan lagi percakapan yang sudah dihapus (sengaja, karena dipilih pengguna).
- **Penghapusan hanya lokal.** File JSON yang sudah diekspor dan data di perangkat lain tidak ikut terhapus. Cadangan data rusak yang bukan JSON valid tidak bisa disaring dan dibiarkan.
- **PBKDF2 150.000 iterasi** berada di bawah rekomendasi OWASP saat ini (600.000 untuk PBKDF2-HMAC-SHA256). Tidak diubah di sini karena beban pada perangkat murah; tiap akun menyimpan `iter`, jadi menaikkannya nanti kompatibel dengan akun lama.
- **Password demo** (`admin123`, `petugas123`) masih ada di `userData.js` dan README; di penyimpanan hanya hash-nya, tetapi tetap ganti sebelum dipakai sungguhan.
- `logActivity(actor, ...)` masih menerima pelaku dari pemanggil. Semua pemanggil di aplikasi mengirim pelaku dari sesi, tetapi panggilan langsung bisa mencatat atas nama siapa pun. Log ini sudah diberi label bukan bukti audit.
- Koreksi tahap 2: batasan "di HTTP biasa kata sandi tetap tersimpan sebagai teks biasa" tidak berlaku lagi.
