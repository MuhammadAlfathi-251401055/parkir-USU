# Parkir USU

**Parkir USU** adalah website simulasi informasi ketersediaan area parkir di lingkungan Universitas Sumatera Utara (USU). Proyek ini dikembangkan sebagai bagian dari tugas UAS mata kuliah Etika Profesi.

Website dirancang untuk membantu pengunjung memperoleh informasi mengenai status ketersediaan parkir, khususnya dalam skenario kegiatan wisuda di USU.


## Fitur Utama

### 1. Pengunjung
- Melihat informasi lima lokasi parkir.
- Melihat status ketersediaan parkir mobil dan motor.
- Melihat detail lokasi parkir.
- Melihat peta skematis lokasi parkir.
- Mendapatkan panduan akses parkir.

### 2. Petugas Lapangan
- Login menggunakan akun petugas.
- Melihat lokasi parkir sesuai penugasan masing-masing.
- Memperbarui status ketersediaan parkir mobil dan motor.
- Melihat waktu dan identitas petugas yang terakhir memperbarui status.
- Tidak dapat memperbarui status setelah sesi wisuda berakhir.

Setiap akun petugas memiliki satu lokasi parkir yang menjadi tanggung jawabnya.

### 3. Admin
- Memantau dan memperbarui status seluruh lokasi parkir.
- Mengelola lokasi parkir.
- Mengubah akun sendiri.
- Mengelola akun petugas hanya sesuai izin dari Super Admin.

### 4. Super Admin
- Hanya satu, tidak bisa dibuat ulang atau dihapus, dan hanya bisa diubah oleh dirinya sendiri.
- Mengelola akun admin dan petugas.
- Memberi izin admin (buat, lihat, ubah, hapus) untuk sebagian atau semua akun petugas.
- Mengakhiri dan memulai sesi wisuda, serta mereset status parkir.
- Melihat log aktivitas.

Tempat wisuda tetap di Auditorium USU (diatur di `src/config.js`).

## Lokasi Parkir

Website menyediakan lima lokasi parkir:

1. Parkir Auditorium USU
2. Parkir FEB USU
3. Parkir FIB USU
4. Parkir Pendopo USU
5. Parkir Perpustakaan USU

## Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| React | Membangun antarmuka website |
| Vite | Development server dan build aplikasi |
| Tailwind CSS | Styling dan desain responsif |
| React Router DOM | Pengaturan navigasi halaman |
| LocalStorage | Penyimpanan data simulasi di browser |
| JavaScript | Logika dan interaksi aplikasi |

## Persyaratan Sistem

Sebelum menjalankan proyek, pastikan perangkat sudah memiliki:

- Node.js (disarankan menggunakan versi LTS).
- npm (biasanya sudah terpasang bersama Node.js).
- Git.
- Visual Studio Code atau editor kode lainnya.
- Browser seperti Google Chrome.

Untuk memeriksa instalasi Node.js dan npm, jalankan:

```bash
node -v
npm -v
```

## Cara Menjalankan Proyek di Komputer Lokal

### 1. Clone Repository

Buka terminal atau PowerShell, kemudian jalankan:

```bash
git clone https://github.com/Rioprb064/parkir-USU.git
```

### 2. Masuk ke Folder Proyek

```bash
cd parkir-USU
```

### 3. Install Dependencies

Jalankan perintah berikut untuk mengunduh seluruh dependency yang dibutuhkan:

```bash
npm install
```

Tunggu hingga proses instalasi selesai.

### 4. Jalankan Development Server

```bash
npm run dev
```

Jika berhasil, Vite akan menampilkan alamat lokal, biasanya:

```text
http://localhost:5173/
```

Buka alamat tersebut melalui browser untuk menjalankan website.

### 5. Menghentikan Development Server

Untuk menghentikan server, kembali ke terminal dan tekan:

```text
Ctrl + C
```

## Akun Demo

Gunakan akun berikut untuk mencoba fitur administrator dan petugas lapangan.

### Administrator

| Username | Password |
|---|---|
| admin (Super Admin) | admin123 |

### Petugas Lapangan

| Petugas | Username | Password | Lokasi Tugas |
|---|---|---|---|
| Petugas 1 | petugas1 | petugas123 | Auditorium USU |
| Petugas 2 | petugas2 | petugas123 | FEB USU |
| Petugas 3 | petugas3 | petugas123 | FIB USU |
| Petugas 4 | petugas4 | petugas123 | Pendopo USU |
| Petugas 5 | petugas5 | petugas123 | Perpustakaan USU |

**Catatan:** Akun di atas hanya untuk kebutuhan demonstrasi. Jangan menggunakan kredensial tersebut untuk sistem produksi.

## Penyimpanan Data

Pada versi saat ini, website menggunakan `LocalStorage` browser untuk menyimpan:

- Data status setiap lokasi parkir.
- Waktu pembaruan status.
- Identitas petugas yang melakukan pembaruan.
- Status sesi wisuda.
- Informasi login pengguna.

Karena menggunakan LocalStorage, data hanya tersimpan pada browser dan perangkat masing-masing. Perubahan yang dilakukan pada satu perangkat belum otomatis tersinkronisasi dengan perangkat lain.

Untuk mengembalikan data parkir ke kondisi awal, gunakan fitur reset pada dashboard administrator.

## Tampilan Responsif

Website dikembangkan dengan pendekatan mobile-first, sehingga tampilan utamanya diprioritaskan untuk perangkat smartphone. Website juga dapat diakses melalui desktop dan laptop dengan penyesuaian tata letak secara responsif.

Untuk menguji tampilan mobile melalui Google Chrome:

1. Buka website.
2. Tekan `F12`.
3. Tekan `Ctrl + Shift + M`.
4. Pilih perangkat atau ukuran layar yang ingin diuji.

## Struktur Folder

```text
parkir-USU/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── ParkingCard.jsx
│   │   └── StatusBadge.jsx
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   └── ParkingContext.jsx
│   ├── data/
│   │   ├── parkingData.js
│   │   └── userData.js
│   ├── layouts/
│   │   ├── AdminLayout.jsx
│   │   ├── OfficerLayout.jsx
│   │   └── VisitorLayout.jsx
│   ├── pages/
│   │   ├── admin/
│   │   ├── officer/
│   │   └── visitor/
│   ├── routes/
│   │   ├── AppRoutes.jsx
│   │   └── ProtectedRoute.jsx
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── README.md
└── vite.config.js
```

## Kontribusi dan Pengembangan

Rekan pengembang dapat melanjutkan pengerjaan dengan membuat branch baru agar perubahan tidak langsung dilakukan pada branch utama.

Contoh:

```bash
git checkout -b nama-branch
```

Setelah melakukan perubahan:

```bash
git add .
git commit -m "deskripsi perubahan"
git push -u origin nama-branch
```

Untuk memperbarui branch lokal dengan perubahan terbaru dari repository utama:

```bash
git pull origin main
```

Repository:

https://github.com/Rioprb064/parkir-USU

---

**Parkir USU — Website Simulasi Informasi Parkir Universitas Sumatera Utara.**
