# TECHNOVERSE

Fondasi platform belajar teknik interaktif: elektronik, IoT, pemrograman mikrokontroler, dan robotika.

## Status

Phase 1–3 menyediakan fondasi aplikasi, Learning Center, dan Component Library. Programming Lab (Phase 5) mendukung blok terbatas dan contoh C++, tetapi operasi perangkat menunggu simulator Phase 4. Akun, proyek, dan sinkronisasi Phase 8 opsional memakai Supabase; tanpa konfigurasi, aplikasi tetap berjalan lokal.

## Menjalankan aplikasi

Stack memakai React, TypeScript, Vite, Tailwind CSS 4, React Router, Lucide, dan Zustand. Di komputer yang mendukung dependency Vite:

```sh
npm install
npm run dev
```

Untuk build produksi:

```sh
npm run build
npm run preview
```

Pengecekan yang tersedia:

```sh
npm run check
npm test
npm run build
```

### Supabase (opsional)

Salin `.env.example` ke `.env.local` lalu isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dengan URL project dan public/anon key dari Supabase. Jangan gunakan service-role key atau kredensial database. Tanpa dua nilai tersebut, mode demo lokal aktif.

Terapkan migrasi melalui Supabase CLI pada project yang sudah dilink:

```sh
supabase db push
```

Migrasi Phase 8 berada di `supabase/migrations/202612260001_phase8_user_cloud.sql`. Auth email, profil, project, progress, achievement, dan RLS perlu diuji pada project Supabase milik pengelola sebelum dipakai pengguna.

### Programming Lab

Buka `/programming-lab`. Blocks mode hanya menjalankan instruction yang di-allow-list: Serial Print, Serial variable, Delay, assignment angka, kondisi angka, dan repeat terbatas. Digital Write, sensor, analog read, motor, dan servo ditolak karena Phase 4 belum menyediakan simulator. Code mode memakai Monaco untuk membaca/mengedit contoh Arduino C++; teks C++ tidak pernah dikompilasi atau dijalankan.

Snippet disimpan pada penyimpanan lokal versi `technoverse.programming.snippets.v1` dan juga muncul sebagai proyek lokal. Project JSON dibatasi hingga 1 MB dan menolak key/credential yang tampak sensitif; ini bukan pengganti kontrol keamanan untuk data yang dimasukkan pengguna.

### Phase 8 storage

`/projects` menyediakan CRUD proyek code melalui penyimpanan lokal, lalu CRUD cloud setelah login. Import lokal ke cloud hanya berjalan setelah konfirmasi; sumber lokal tetap disimpan. Update cloud memakai pemeriksaan `updated_at` dan menolak konflik, dengan opsi simpan salinan lokal. Progress Learning Center tetap lokal sampai pengguna menekan “Gabungkan progres lokal ke cloud”; setelah itu sinkronisasi progress berikutnya diaktifkan untuk akun tersebut.

Belum tersedia simulator Phase 4, skema proyek circuit/robot, backend terpercaya untuk memverifikasi capaian belajar, atau kredensial project Supabase untuk menguji end-to-end. Karena itu, efek GPIO belum disimulasikan dan progres/achievement cloud berasal dari klaim progress akun sendiri, bukan bukti eksekusi hardware.

Di Android, folder `/storage/emulated/0` membatasi symlink dan pemetaan native binary. Jika build langsung gagal, salin folder proyek (tanpa `node_modules`) ke penyimpanan internal Termux, jalankan `npm install` di sana, lalu jalankan skrip yang sama. Jangan salin `node_modules` antar perangkat.

## Struktur awal

- `src/components/` — shell dan komponen bersama.
- `src/navigation/` — definisi item navigasi.
- `src/pages/` — halaman beranda dan route bagian produk.
- `src/styles/` — token desain dan gaya global responsif.
- `src/App.tsx` — pemetaan route aplikasi.

## Keputusan fondasi

- UI memakai dark navy, aksen cyan/blue, garis tipis, dan ilustrasi sirkuit CSS ringan; homepage tidak memuat scene 3D.
- Navigasi desktop berupa sidebar dan berubah menjadi drawer pada layar kecil.
- Bahasa tampilan berbahasa Indonesia; nama area utama tetap memakai label produk yang mudah dikenali.
- Isi halaman yang belum dibangun diberi status fondasi, bukan disamarkan sebagai fitur siap pakai.
- Implementasi simulasi dan fakta komponen akan ditambahkan pada fase khusus dengan dukungan yang dinyatakan secara eksplisit.

## Rencana tahap berikutnya

1. Learning Center dengan materi dasar dan progres lokal.
2. Component Library dengan metadata terverifikasi dan tautan datasheet.
3. Circuit workspace dan model koneksi yang bisa divalidasi.
4. Programming Lab dengan adapter eksekusi terbatas.
5. Robotics Lab dan simulasi gerak terpisah dari rendering.
6. Proyek lokal, lalu opsi Supabase setelah konfigurasi tersedia.
