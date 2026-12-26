# TECHNOVERSE

Fondasi platform belajar teknik interaktif: elektronik, IoT, pemrograman mikrokontroler, dan robotika.

## Status

Fondasi Phase 1 sudah dilengkapi implementasi awal untuk Virtual Electronics Lab (Phase 4), 3D Robotics Laboratory (Phase 6), dan Robotics Simulation (Phase 7). Learning Center (Phase 2), Component Library (Phase 3), Programming Lab (Phase 5), dan sistem akun/cloud (Phase 8) masih berupa placeholder atau belum tersedia.

Lab elektronik memakai katalog edukatif internal sementara karena Component Library Phase 3 belum ada. Editor mendukung komponen dan koneksi langsung, validasi dasar, demo digital D2/LED, undo/redo, serta penyimpanan lokal; pemetaan hole breadboard ke electrical net dan solver analog belum tersedia. Robot 3D memakai geometri prosedural dan data assembly versi 1. Simulator adalah model kinematika edukatif deterministik, bukan simulasi fisika. Adapter instruksi robot bertipe tersedia, tetapi belum terhubung ke runner Phase 5.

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
- `src/features/robotics-lab/` — kontrak assembly, katalog model prosedural, dan editor 3D.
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

1. Bangun Phase 2/3 agar materi dan metadata komponen yang terverifikasi menjadi sumber kanonik.
2. Lengkapi model topology breadboard Phase 4 dan sambungkan katalog Phase 3.
3. Bangun Phase 5 dan integrasikan hanya instruksi program yang didukung dengan adapter robot.
4. Lanjutkan Phase 8 setelah kebijakan backend, auth, dan penyimpanan aman disiapkan.
5. Ikuti checklist rilis dan catatan batasan pada `RELEASE_CHECKLIST.md`.
