# CUKUP

Demo web program pencegahan burnout mahasiswa. CUKUP membantu mahasiswa meninjau beban kuliah dan memperlihatkan cara program studi menghubungkan peserta dengan dukungan manusia.

## Jalankan secara lokal

Gunakan Node.js 22.12 atau lebih baru.

```sh
npm ci
npm run dev
```

Buka alamat yang ditampilkan Vite. Untuk menguji hasil build, jalankan `npm run build` lalu `npm run preview`.

## Coba alur demo

1. Sebagai **Mahasiswa**, buka **Kartu Beban** untuk melihat penandaan pada pekan dengan sedikitnya tiga tenggat besar.
2. Buka **Skrining**, mulai putaran, lalu pilih skenario fiktif **Dukungan tersedia**.
3. Buka **Dukungan & Rujukan**, minta pendampingan, lalu ganti peran dari menu profil ke **Pendamping sebaya**. Tandai mahasiswa dihubungi dan jadwalkan pertemuan.
4. Ganti ke **Konselor kampus**, tandai pertemuan terhubung, lalu kembali ke mahasiswa untuk melihat statusnya.
5. Coba **Dosen PA**, **Koordinator prodi**, **Pimpinan kampus**, **Tim Etik**, dan **Admin sistem** melalui menu peran. Di ruang mahasiswa, **Privasi & Data** menyediakan penarikan persetujuan, penghapusan, dan pengaturan ulang demo.

Data awal adalah contoh. Perubahan tersimpan di browser. Pergantian peran mendemonstrasikan layar masing-masing, tanpa autentikasi server. Pilihan skrining menjalankan skenario tetap. Registrasi kampus, instrumen tervalidasi, notifikasi layanan sungguhan, penyimpanan server, dan protokol klinis berada di luar demo. Gunakan data fiktif saat mencoba fitur.

## Deploy ke Render

Hubungkan repositori ini di **New → Blueprint** pada Render. Blueprint membangun situs statis dari `render.yaml` dan menerbitkan direktori `dist`. Situs memakai navigasi dengan fragmen URL sehingga dapat dibuka langsung pada semua layar. Deployment tidak membutuhkan basis data atau rahasia aplikasi. [Dokumentasi Render Blueprint](https://render.com/docs/blueprint-spec)

## Materi esai

Semua tangkapan layar berasal dari demo dengan data fiktif.

- [Panduan penggunaan visual (PDF)](hasil/Panduan%20Visual%20CUKUP.pdf)
- [Video alur dengan narasi dan takarir bahasa Indonesia (MP4)](hasil/Video%20Alur%20CUKUP.mp4)
- [23 mockup fitur dan layar ponsel (ZIP)](hasil/Mockup%20Mobile%20CUKUP.zip)
- [Mockup desktop dan ponsel untuk esai (PNG)](hasil/Mockup%20Esai%20CUKUP.png)
