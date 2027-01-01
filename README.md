# TECHNOVERSE

Fondasi platform belajar teknik interaktif: elektronik, IoT, pemrograman mikrokontroler, dan robotika.

## Status

Phase 1–8 menyediakan fondasi aplikasi, Learning Center, Component Library, Virtual Electronics Lab, Programming Lab, Robotics Laboratory, Robotics Simulation, dan akun/proyek cloud opsional.

Lab elektronik memakai katalog edukatif internal sementara. Editor mendukung komponen dan koneksi langsung, validasi dasar, demo digital D2/LED, undo/redo, serta penyimpanan lokal; pemetaan hole breadboard ke electrical net dan solver analog belum tersedia. Robotics Lab memuat template Smart Electronics Workbench bergaya industrial dengan ukuran acuan Tinkercad dan template robot 2WD. Geometri 3D bersifat prosedural; simulator robot tetap model kinematika edukatif deterministik, bukan simulasi fisika.

Programming Lab menyediakan blok terbatas dan contoh C++; source C++ bebas tidak dieksekusi. Blok output serial, variabel, kondisi, repeat, dan delay berjalan melalui allow-list; GPIO belum terhubung ke simulator Phase 4. Akun, proyek, dan sinkronisasi progres Phase 8 memakai Supabase secara opsional; tanpa konfigurasi, aplikasi tetap berjalan lokal.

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

Buka `/programming-lab`. Blocks mode hanya menjalankan instruction yang di-allow-list: Serial Print, Serial variable, Delay, assignment angka, kondisi angka, dan repeat terbatas. Digital Write, sensor, analog read, motor, dan servo belum terhubung dengan simulator Phase 4. Code mode memakai Monaco untuk membaca/mengedit contoh Arduino C++; teks C++ tidak pernah dikompilasi atau dijalankan.

Snippet disimpan pada penyimpanan lokal versi `technoverse.programming.snippets.v1` dan juga muncul sebagai proyek lokal. Project JSON dibatasi hingga 1 MB dan menolak key/credential yang tampak sensitif; ini bukan pengganti kontrol keamanan untuk data yang dimasukkan pengguna.

### Robotics Lab

Buka `/robotics-lab` untuk merakit template **Smart Electronics Workbench** atau beralih ke template **Robot 2WD**. Workbench menggunakan proporsi meja 1.200 × 650 mm, tabletop pada tinggi 750 mm, dan rak monitor pada tinggi 870 mm. Model awal mencakup rangka serta kaki hitam, laci dan tray kabel, monitor, keyboard, mouse, alas ESD, breadboard, Arduino Uno, ESP32, organizer komponen, lampu, panel kontrol, grommet, dan aksesori.

Inspector workbench menerima posisi dalam mm dengan sumbu Tinkercad: X kiri/kanan, Y depan/belakang, Z vertikal. Posisi awal ditampilkan sebagai koordinat sudut bawah komponen. Scene Three.js tetap memakai Y sebagai sumbu vertikal dan memetakan koordinat Tinkercad ke sumbu scene tersebut. Geser, rotasi, snap 5 mm, duplikasi, penghapusan, hierarchy, penyimpanan lokal, serta import/export JSON tersedia. Saat mengganti template, assembly aktif disimpan di browser.

Workbench adalah ilustrasi 3D prosedural, bukan file Tinkercad atau rancangan fabrikasi tervalidasi. Grommet hanya detail visual; lubang tidak dipotong secara boolean pada tabletop. Kabel, dimensi aksesori, dan sambungan merupakan pendekatan visual. Template robot 2WD tetap menyediakan export kontrak simulasi; workbench tidak dikirim ke simulator robot.

### Phase 8 storage

`/projects` menyediakan CRUD proyek code melalui penyimpanan lokal, lalu CRUD cloud setelah login. Import lokal ke cloud hanya berjalan setelah konfirmasi; sumber lokal tetap disimpan. Update cloud memakai pemeriksaan `updated_at` dan menolak konflik, dengan opsi simpan salinan lokal. Progress Learning Center tetap lokal sampai pengguna menekan “Gabungkan progres lokal ke cloud”; setelah itu sinkronisasi progress berikutnya diaktifkan untuk akun tersebut.

Integrasi Programming Lab dengan simulator Phase 4, skema proyek circuit/robot, backend terpercaya untuk memverifikasi capaian belajar, dan konfigurasi Supabase deployment masih belum tersedia. Karena itu, efek GPIO belum dieksekusi dari Programming Lab dan progres/achievement cloud berasal dari klaim progress akun sendiri, bukan bukti eksekusi hardware.

Konfigurasi Vercel memakai build `npm run build`, output `dist`, dan rewrite SPA agar refresh pada route client-side membuka `index.html`. Tidak ada environment variable yang diperlukan oleh fitur lokal yang tersedia saat ini.

Menjalankan tes domain:

```sh
npm test
```

Di Android, folder `/storage/emulated/0` membatasi symlink dan pemetaan native binary. Jika build langsung gagal, salin folder proyek (tanpa `node_modules`) ke penyimpanan internal Termux, jalankan `npm install` di sana, lalu jalankan skrip yang sama. Jangan salin `node_modules` antar perangkat.

## Struktur awal

- `src/components/` — shell dan komponen bersama.
- `src/navigation/` — definisi item navigasi.
- `src/pages/` — halaman beranda dan route bagian produk.
- `src/features/electronics-lab/` — model rangkaian, validasi, demo digital terbatas, dan editor SVG.
- `src/features/robotics-lab/` — template workbench dan robot 2WD, katalog model prosedural, kontrak assembly, serta editor 3D. Detail ukuran dan koordinat ada di `src/features/robotics-lab/README.md`.
- `src/features/robotics-simulation/` — engine kinematika deterministik, adapter typed, dan panel telemetry.
- `src/styles/` — token desain dan gaya global responsif.
- `src/App.tsx` — pemetaan route aplikasi.

## Keputusan fondasi

- UI memakai dark navy, aksen cyan/blue, garis tipis, dan ilustrasi sirkuit CSS ringan; homepage tidak memuat scene 3D.
- Navigasi desktop berupa sidebar dan berubah menjadi drawer pada layar kecil.
- Bahasa tampilan berbahasa Indonesia; nama area utama tetap memakai label produk yang mudah dikenali.
- Isi halaman yang belum dibangun diberi status fondasi, bukan disamarkan sebagai fitur siap pakai.
- Implementasi simulasi dan fakta komponen akan ditambahkan pada fase khusus dengan dukungan yang dinyatakan secara eksplisit.

## Rencana tahap berikutnya

1. Sambungkan katalog Component Library ke model topology breadboard Phase 4.
2. Integrasikan adapter Programming Lab dengan simulator hardware dan robotics hanya untuk instruction yang tervalidasi.
3. Uji Auth dan kebijakan RLS Phase 8 pada project Supabase deployment.
4. Ikuti checklist rilis dan catatan batasan pada `RELEASE_CHECKLIST.md`.
