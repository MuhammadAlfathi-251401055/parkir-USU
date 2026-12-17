# Perubahan 4 (17 Desember 2026)

## Sesi wisuda
- Status tampil setelah data dimuat sebagai penanda ringkas (lihat "Revisi lanjutan" di bawah): **berlangsung**, **usai**, atau **belum tersedia**.
- "Belum tersedia" dipakai jika status sesi tidak terbaca, supaya tidak tertulis "berlangsung" tanpa data.

## Akurasi informasi
- Sebelum data tiba tampil "Memuat data parkir…". Jika gagal, ada tombol "Coba lagi".
- Jika pembaruan gagal atau offline, muncul peringatan data lama. Data dimuat ulang saat online kembali atau tab dibuka lagi.
- Beranda: "Bisa Dipakai" kini menghitung Kosong, Tersedia, dan Hampir Penuh.
- Jumlah kendaraan ditulis "kendaraan terparkir".
- Reset admin tidak lagi menandai lokasi "baru diperbarui", melainkan "Belum diperbarui".
- Dialog reset menyebut bahwa jumlah, catatan, dan foto ikut dihapus. Gagal mengubah sesi atau reset kini menampilkan pesan.

## Tampilan yang dirapikan
- Detail: nama petugas dan riwayat perubahan status dihapus; waktu pembaruan digabung ke Kondisi Parkir; Petunjuk Akses hanya tampil jika ada isinya.
- Panduan: ditambah langkah halaman Terdekat; daftar lokasi ganda dihapus.
- Kalimat pengantar yang tidak perlu dihapus.
- Kartu tanpa foto tidak menampilkan kotak kosong.
- Jarak: angka akurasi dihapus. Catatan "lokasi Anda kurang akurat" sudah dihapus sepenuhnya (lihat "Revisi lanjutan").
- Tombol di Terdekat menjadi "Arahkan via Google Maps".

## Privasi
- Teks disesuaikan: data parkir ada di Supabase, localStorage hanya untuk pilihan persetujuan (dijelaskan di bagian "Hapus catatan pilihan" halaman Privasi).
- "Hapus catatan pilihan" sekaligus menghapus salinan cadangannya.
- Versi pemberitahuan menjadi 2026-12-17, jadi pengunjung ditanya ulang soal pratinjau Maps.

## Pembersihan
- `accounts.js` hanya menyisakan `can`; `jsonList`, `scrubBackup`, dan `HISTORY_LIMIT` dihapus.
- Komentar penjelas dihapus, tersisa penanda blok.
- `validate.js`: regex `cleanText` diganti agar tidak perlu komentar eslint.

## File yang harus dihapus manual
```
git rm public/icons.svg src/assets/hero.png src/components/StatusInfo.jsx src/data/destinations.js src/data/parkingData.js src/data/userData.js src/pages/visitor/ParkingMap.jsx src/utils/crypto.js src/utils/id.js perubahan_3.md
```

## Pemeriksaan
- Lint, build, dan 22 tes lolos.
- Alur pengunjung diuji di browser (360 px) dengan server Supabase tiruan. Halaman admin dan Reset tidak diuji di browser.

## Wajib dicek di Supabase asli
1. Akhiri dan mulai sesi dari admin, sambil membuka aplikasi di jendela privat.
   - Tertulis "belum tersedia": pengunjung belum bisa membaca status. Jalankan:
```sql
create policy "app_settings_sesi_publik" on public.app_settings
  for select to anon using (key = 'graduation_session');
```
   - Status baru berubah setelah halaman dibuka ulang: aktifkan realtime:
```sql
alter publication supabase_realtime add table public.app_settings;
```
2. Coba Reset. Jika gagal karena `updated_at` tidak boleh kosong:
```sql
alter table public.parking_locations alter column updated_at drop not null;
```
   Jika berhasil tetapi tetap tertulis "baru diperbarui", ada trigger database yang mengisi ulang waktunya.
3. Koordinat Auditorium USU di `config.js` belum terverifikasi (data lama menandainya disalin dari titik parkir). Semua jarak di Terdekat bergantung pada titik ini; cocokkan di Google Maps.
4. Nama petugas dan riwayat tidak ditampilkan, tetapi masih bisa terkirim ke browser. Menutupnya perlu diatur di database (RLS atau view).

## Revisi lanjutan (tampilan pengunjung)

### Status sesi wisuda
- Banner di atas halaman diganti penanda ringkas di sisi kanan judul halaman (Beranda, Lokasi, Detail, Terdekat, Panduan, Privasi). Di layar sempit penanda turun di bawah judul. Di Halaman Awal penanda ada di bawah deskripsi.
- Hijau "Wisuda berlangsung": titik meredup sekali tiap 3 detik.
- Merah "Wisuda usai": titik meredup sangat lambat, satu siklus 27 detik (3 pangkat 3 dari 3 detik).
- Abu-abu "Status wisuda belum tersedia": titik diam.
- Pengguna yang mengaktifkan "kurangi gerakan" di perangkat melihat titik diam.
- Penanda diturunkan 1,5 px agar sejajar dengan huruf judul (diukur dari tangkapan layar dengan font Segoe UI).
- Peringatan "Gagal memperbarui data" tetap ada (di atas isi halaman, hanya saat pembaruan gagal) karena memengaruhi kebenaran data.
- Keterangan "status parkir tidak lagi diperbarui" tidak lagi ditulis di penanda. Kartu lokasi tetap menampilkan waktu dan usia pembaruan.

### Izin lokasi
- Izin lokasi tidak lagi diminta otomatis saat halaman dibuka. Dialog browser muncul setelah pengunjung menekan "Aktifkan lokasi" (Beranda, Lokasi, Detail) atau "Izinkan lokasi" (Privasi).
- Status izin dibaca langsung dari browser (Permissions API) dan ikut berubah bila pengunjung mengubahnya di pengaturan situs: Belum dipilih, Diizinkan, Diblokir.
- Jika izin sudah diberikan sebelumnya, jarak langsung muncul tanpa menekan tombol.
- Kotak informasi lokasi hanya tampil saat ada yang bisa dilakukan pengunjung: "Aktifkan lokasi" atau petunjuk izin diblokir. Status memuat dan keterangan "Jarak dihitung dari lokasi Anda" tidak lagi ditampilkan di kotak; status memuat cukup di tiap kartu ("Mengambil lokasi…").
- Penjelasan jarak dipindah ke tombol informasi (i) di sisi kanan angka jarak. Balon penjelasan menutup saat menekan di luar balon atau menekan Escape, dan lebarnya menyesuaikan layar.
- Jika diblokir, halaman menjelaskan cara mengizinkannya lewat pengaturan situs. Browser tidak mengizinkan situs mencabut atau mengubah izin dari dalam aplikasi.
- Browser tanpa Permissions API (Safari lama): status hanya diketahui setelah pengunjung menekan tombol.
- Lokasi tetap tidak disimpan dan tidak dikirim ke server.

### Teks
- Catatan "(lokasi Anda kurang akurat)" dihapus. Jarak tetap ditulis dengan "±".
- Kartu "Pilihan persetujuan" dihapus dari daftar "Data yang dipakai" di halaman Privasi karena tidak dibagikan ke pihak mana pun. Informasi penyimpanannya dipindah ke bagian "Hapus catatan pilihan".
- Istilah "localStorage" diganti "penyimpanan lokal" di semua teks untuk pengunjung.
- Paragraf pembuka halaman Privasi diringkas menjadi dua kalimat. Versi pemberitahuan dipindah ke baris kecil di bagian bawah halaman.
- Langkah Lokasi di Panduan menyebut tombol Aktifkan lokasi.

### Komentar
- Komentar yang masih berupa kalimat penjelas diubah menjadi penanda blok singkat (geo.js, store.js, time.js, CrudManager, OfficerAccount, OfficerNotifications, AdminActivity, ParkingContext) dan semua komentar baru ditulis sebagai penanda blok.

### Responsif
- Navbar desktop (768 sampai 1023 px) dirapatkan agar enam menu tidak terpotong.
- Header mobile dirapatkan agar judul tidak terpotong di layar 320 px.
- Status Mobil dan Motor di kartu ditumpuk ke bawah pada lebar di bawah 400 px agar label "Hampir Penuh" tidak keluar kotak.
- Kelas `wrap-break-words` (tidak dikenal Tailwind) diganti `wrap-break-word` di halaman pengunjung, petugas, dan admin supaya teks panjang benar-benar turun baris.

### Pemeriksaan
- Lint, build, dan 22 tes lolos.
- Diuji di Chromium headless dengan data Supabase tiruan pada lebar 320, 375, 768, 1024, dan 1440 px untuk Halaman Awal, Beranda, Lokasi, Detail, Terdekat, Panduan, dan Privasi, dengan dan tanpa izin lokasi: tidak ada konten yang meluber ke samping.
- Belum diuji: font Segoe UI (kesejajaran penanda hanya diukur dari tangkapan layar), kedipan titik, dan dialog izin lokasi asli browser.
- Jika akurasi lokasi perangkat sangat kasar (mis. komputer tanpa GPS), angka jarak tetap hanya perkiraan kasar.

### Privasi dan tombol informasi (revisi lanjutan)
- Tombol informasi (i) dikecilkan menjadi 20 px (sebelumnya 28 px) agar setinggi baris teks jarak di sisi kirinya. Area sentuh tetap sekitar 40 px. Tinggi minimum baris jarak ikut disesuaikan. Tombol ini hanya dipakai di halaman pengunjung.
- Halaman Privasi, bagian "Data yang dipakai": kalimat "Data wajib diperlukan agar aplikasi berjalan. Data opsional hanya dipakai bila Anda setuju." dipindah ke balon tombol informasi di seberang judul.
- Kalimat tentang tombol Arahkan via Google Maps dipindah ke dalam kartu Pratinjau Google Maps sebagai baris "Catatan:", sejajar dengan baris Data, Tujuan, Disimpan, dan Dibagikan.
- Baris "Data" pada kartu Pratinjau Google Maps ditambah keterangan bahwa permintaan ke Google berisi koordinat lokasi parkir yang dibuka. Alasannya: alamat embed memang memuat koordinat itu, jadi teks sebelumnya kurang lengkap.

#### Pemeriksaan akurasi teks
- Pratinjau hanya dimuat setelah pengunjung menyetujui, dan hanya di halaman Detail saat lokasi pengunjung aktif.
- Alamat tombol Arahkan hanya memuat koordinat tujuan. Posisi pengunjung tidak ikut dikirim dari aplikasi.
- Data parkir tidak disimpan di penyimpanan lokal. Yang disimpan hanya pilihan persetujuan.
- Belum dijalankan: lint, build, 22 tes, dan uji tampilan di browser. Sintaks ketiga file diperiksa dengan esbuild saja. Ukuran tombol dan posisi balon di halaman Privasi perlu dilihat langsung.

