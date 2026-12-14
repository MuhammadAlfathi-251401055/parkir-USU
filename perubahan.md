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
