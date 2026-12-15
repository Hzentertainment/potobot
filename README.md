# Photobooth Studio

Aplikasi photobooth gratis berbasis browser menggunakan React + Vite.

## Fitur
- Preview kamera
- Kamera depan/belakang (jika perangkat mendukung)
- Countdown 3, 5, atau 10 detik
- Ambil foto, galeri sementara, download, dan hapus foto

## Menjalankan lokal
```bash
npm install
npm run dev
```

## Deploy ke GitHub Pages
1. Upload seluruh isi folder project ke repository, pada branch `main`.
2. Buka **Settings → Pages**.
3. Pada **Build and deployment → Source**, pilih **GitHub Actions**.
4. Workflow akan build dan deploy setiap ada commit ke `main`.

Kamera memerlukan izin browser dan halaman HTTPS. Foto disimpan sementara di memori browser; refresh halaman akan menghapus galeri.
