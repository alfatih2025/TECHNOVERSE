# TECHNOVERSE

Fondasi platform belajar teknik interaktif: elektronik, IoT, pemrograman mikrokontroler, dan robotika.

## Status

Phase 1: fondasi aplikasi, navigasi, halaman beranda, dan responsivitas awal. Simulator elektronik, materi terstruktur, robotika 3D, akun, serta sinkronisasi belum diimplementasikan.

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
