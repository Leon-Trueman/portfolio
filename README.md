# Portfolio Leon Trueman Tambunan

Web portofolio Next.js (React). Halaman: Home, Projects (plus halaman detail tiap proyek), About, Contact. Ada dark mode dan tombol download CV. Tanpa database.

## Jalankan di komputer

1. Buka folder ini di VS Code (folder yang isinya langsung `package.json`).
2. Di terminal:

   ```
   npm install
   npm run dev
   ```

3. Buka http://localhost:3000

## Ganti isi web

Semua teks ada di `data/profile.js`:
- `profile`: nama, kontak, kalimat utama di halaman depan
- `receipt`: isi struk di halaman depan
- `projects`: proyek. Tambah proyek baru dengan menyalin satu blok `{ ... }`. `slug` jadi alamat halamannya.
- `about`, `skills`, `education`, `trainings`

File CV: `public/CV_Leon_Trueman_Tambunan.pdf`. Timpa file ini kalau CV di-update (nama file harus sama).

Warna dan jarak: `app/globals.css` (bagian paling atas).

## Online-kan di Vercel

1. Bikin repository baru di GitHub, misalnya `portfolio`.
2. Upload isi folder ini ke repository itu. Folder `node_modules` dan `.next` jangan ikut (sudah diatur di `.gitignore`).
3. Login ke https://vercel.com pakai akun GitHub.
4. Add New > Project > pilih repository `portfolio` > Deploy. Setting biarkan default.
5. Setelah jadi, ganti nama domain di Settings > Domains, misalnya `leon-tambunan.vercel.app`.

Setiap kali kamu push perubahan ke GitHub, Vercel otomatis meng-update web.

## Bahasa

Pilihan bahasa ada di kanan atas (English / Indonesia). Semua teks per bahasa ada di `data/profile.js`, di dalam `content.en` dan `content.id`.

## Preview CV

Tombol "View CV" menampilkan gambar `public/cv-preview.jpg`, dan tombol unduhnya mengambil `public/CV_Leon_Trueman_Tambunan.pdf`. Kalau CV di-update, ganti dua file itu. Gambar preview bisa dibuat dari PDF dengan cara screenshot halaman CV lalu simpan sebagai `cv-preview.jpg`.
