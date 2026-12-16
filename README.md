# Parkir USU

**Parkir USU** adalah website simulasi informasi ketersediaan area parkir di lingkungan Universitas Sumatera Utara (USU). Proyek ini dikembangkan sebagai bagian dari tugas UAS mata kuliah Etika Profesi.

Website digunakan untuk memperlihatkan contoh penerapan sistem informasi parkir, khususnya dalam skenario kegiatan wisuda di USU. Proyek ini merupakan website simulasi untuk keperluan akademik, bukan sistem operasional parkir publik.

## Fitur Utama

### 1. Pengunjung
- Melihat daftar lokasi parkir.
- Melihat status ketersediaan parkir mobil dan motor.
- Melihat detail lokasi parkir.
- Melihat peta lokasi parkir.
- Mendapatkan panduan akses parkir.
- Melihat rekomendasi lokasi parkir.

### 2. Petugas
- Login menggunakan username dan password.
- Melihat lokasi parkir sesuai penugasan.
- Memperbarui status ketersediaan parkir mobil dan motor.
- Memasukkan perkiraan jumlah kendaraan.
- Menambahkan alasan dan catatan perubahan status.
- Melihat riwayat pembaruan status parkir.

Setiap akun petugas memiliki satu lokasi parkir yang menjadi tanggung jawabnya.

### 3. Admin
- Melihat kondisi seluruh lokasi parkir.
- Mengelola lokasi parkir.
- Menambahkan akun petugas.
- Mengubah data akun petugas.
- Mengubah username dan password petugas.
- Mengubah lokasi tugas petugas.
- Menghapus akun petugas.
- Melihat aktivitas sistem.
- Mengelola sesi wisuda dan status parkir.

### 4. Pengelolaan Akun
Pengelolaan akun menggunakan Supabase Auth dan tabel `profiles`.

Akun petugas dibuat melalui Supabase Edge Function `manage-users`. Operasi administratif menggunakan secret yang disimpan di sisi server, bukan di frontend.

Role yang digunakan:
- `admin`
- `officer`

Pengunjung tidak memerlukan akun untuk melihat informasi parkir.

## Lokasi Parkir

Data awal proyek menyediakan enam lokasi:

1. Parkir Auditorium A
2. Parkir Auditorium B
3. Parkir Teknik Kimia
4. Parkir AULA Fakultas Teknik
5. Parkir Keperawatan
6. Parkir Teknik Mesin

Lokasi dapat dikelola oleh Admin melalui halaman pengelolaan lokasi parkir.

## Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| React | Membangun antarmuka website |
| Vite | Development server dan build aplikasi |
| Tailwind CSS | Styling dan desain responsif |
| React Router DOM | Pengaturan navigasi halaman |
| Supabase Auth | Autentikasi pengguna |
| Supabase Database | Penyimpanan profil, lokasi, status, dan riwayat |
| Supabase Storage | Penyimpanan foto lokasi parkir |
| Supabase Realtime | Sinkronisasi data secara realtime |
| Supabase Edge Functions | Operasi administratif pengelolaan akun |
| Leaflet | Menampilkan peta lokasi |
| JavaScript | Logika dan interaksi aplikasi |
| TypeScript dan Deno | Implementasi Edge Function |

## Persyaratan Sistem

Sebelum menjalankan proyek, pastikan perangkat memiliki:

- Node.js versi LTS.
- npm.
- Git.
- Visual Studio Code atau editor kode lainnya.
- Browser seperti Google Chrome.

Untuk memeriksa instalasi:

```bash
node -v
npm -v
```

## Konfigurasi Environment

Buat file `.env` di root proyek.

Isi menggunakan konfigurasi proyek Supabase milik sendiri:

```env
VITE_SUPABASE_URL=https://PROJECT-REF.supabase.co
VITE_SUPABASE_ANON_KEY=SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Nilai tersebut dapat ditemukan melalui Supabase Dashboard pada bagian API Keys.

**Penting:**
- Gunakan publishable key atau anon key untuk frontend.
- Jangan memasukkan service role key atau secret key ke file `.env` frontend.
- Jangan mengunggah file `.env` ke GitHub.
- Secret administratif Edge Function disimpan melalui Supabase Secrets.

## Cara Menjalankan Proyek di Komputer Lokal

### 1. Clone Repository

```bash
git clone https://github.com/Rioprb064/parkir-USU.git
```

### 2. Masuk ke Folder Proyek

```bash
cd parkir-USU
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Konfigurasi Environment

Buat file `.env` sesuai petunjuk pada bagian Konfigurasi Environment.

### 5. Jalankan Development Server

```bash
npm run dev
```

Buka alamat lokal yang ditampilkan Vite, biasanya:

```text
http://localhost:5173/
```

### 6. Pemeriksaan Kode

Jalankan ESLint:

```bash
npm run lint
```

Jalankan pengujian:

```bash
npm run test
```

Buat production build:

```bash
npm run build
```

### 7. Menghentikan Development Server

Tekan:

```text
Ctrl + C
```

## Supabase

Proyek menggunakan Supabase sebagai backend.

Layanan yang digunakan:

- Authentication untuk login pengguna.
- Database untuk profil, lokasi parkir, status parkir, pengaturan sesi, dan riwayat.
- Storage untuk foto lokasi parkir.
- Realtime untuk pembaruan data.
- Edge Functions untuk pengelolaan akun petugas.

### Edge Function Pengelolaan Akun

Function yang digunakan:

```text
supabase/functions/manage-users/index.ts
```

Function ini mendukung:
- `create`: membuat akun petugas.
- `update`: memperbarui akun petugas.
- `delete`: menghapus akun petugas.

Function memverifikasi token pengguna dan memastikan pemanggil memiliki role Admin.

Secret administratif disimpan di Supabase dengan nama:

```text
PARKING_SERVICE_ROLE_KEY
```

Secret tersebut tidak boleh dimasukkan ke frontend atau repository.

Untuk melakukan deployment ulang:

```bash
npx supabase functions deploy manage-users
```

## Struktur Folder

```text
parkir-USU/
├── public/
├── scripts/
├── src/
│   ├── assets/
│   ├── components/
│   ├── context/
│   ├── data/
│   ├── hooks/
│   ├── layouts/
│   ├── lib/
│   ├── pages/
│   │   ├── admin/
│   │   ├── officer/
│   │   └── visitor/
│   ├── routes/
│   ├── utils/
│   ├── App.jsx
│   ├── config.js
│   ├── index.css
│   └── main.jsx
├── supabase/
│   └── functions/
│       └── manage-users/
│           └── index.ts
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── README.md
└── vite.config.js
```

## Keamanan dan Pengelolaan Data

- Kredensial pengguna dikelola oleh Supabase Auth.
- Password tidak disimpan sebagai teks biasa di frontend.
- Secret administratif hanya digunakan pada sisi server.
- Operasi pengelolaan akun dilakukan melalui Edge Function.
- Hak akses database diatur melalui Row Level Security (RLS).
- File environment lokal tidak boleh diunggah ke repository.

Konfigurasi RLS harus disesuaikan dengan role dan kebutuhan akses setiap tabel.

## Tampilan Responsif

Website dikembangkan dengan pendekatan mobile-first, tetapi juga dapat diakses melalui desktop dan laptop.

Untuk menguji tampilan mobile melalui Google Chrome:

1. Buka website.
2. Tekan `F12`.
3. Tekan `Ctrl + Shift + M`.
4. Pilih perangkat atau ukuran layar yang ingin diuji.

## Kontribusi dan Pengembangan

Untuk membuat branch baru:

```bash
git checkout -b nama-branch
```

Setelah melakukan perubahan:

```bash
git add .
git commit -m "deskripsi perubahan"
git push -u origin nama-branch
```

Repository:

https://github.com/Rioprb064/parkir-USU

---

**Parkir USU — Website Simulasi Informasi Parkir Universitas Sumatera Utara.**