# Deploy Customer Auth Bebalek ke Vercel

## 1. Environment variable wajib

Tambahkan di Vercel Project → Settings → Environment Variables:

```env
USER_SESSION_SECRET="<random-secret-minimal-32-karakter>"
```

Gunakan secret berbeda dari `ADMIN_SESSION_SECRET`.

Untuk membuat secret dengan Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Pastikan `DATABASE_URL` yang sudah digunakan proyek tetap tersedia untuk Production, Preview, dan environment yang memang membutuhkan fitur database.

## 2. Database

Fitur registrasi menggunakan model `User` yang sudah ada di `prisma/schema.prisma`. Database production harus memiliki tabel `User` dengan kolom yang sesuai sebelum registrasi dicoba.

Jangan menjalankan migrasi destruktif tanpa backup database. Proyek ZIP sumber ini tidak berisi riwayat `prisma/migrations`, sehingga sinkronisasi schema production perlu mengikuti metode database yang sebelumnya dipakai untuk proyek ini.

## 3. Push source ke GitHub

Repository Vercel saat ini terhubung ke `TUGASBERES/bebalek` branch `main`. Salin isi proyek ini ke repository tersebut, commit, lalu push. Vercel akan membuat deployment baru otomatis dari Git integration.

## 4. Verifikasi setelah deployment

Buka:

```text
https://bebalek.vercel.app/id/auth/register
```

Uji urutan berikut:

1. Isi nama, email, nomor HP, password, dan konfirmasi password.
2. Pastikan registrasi berhasil dan diarahkan ke halaman login.
3. Login dengan akun yang baru dibuat.
4. Pastikan diarahkan ke `/id/account/profile`.
5. Buka `/id/account/bookings`, `/id/account/trips`, `/id/account/favorites`, dan `/id/account/settings`.
6. Klik Keluar lalu pastikan halaman akun mengarahkan kembali ke login.
7. Uji email/nomor HP yang sama untuk memastikan duplicate ditolak.

## 5. Test auth lokal

Setelah dependency proyek tersedia:

```bash
npm install
npm run test:auth
npm run typecheck
npm run lint
npm run build
```

## Catatan terpisah: Google CMS

Log production yang diperiksa sebelum perubahan auth menunjukkan Prisma `P2021` pada `/api/admin/google/sync` karena tabel `public.SyncLog` belum ada di database. Itu adalah masalah sinkronisasi schema/migration Google CMS yang terpisah dari autentikasi pengguna dan belum dimutasi secara otomatis oleh patch ini demi menghindari perubahan database production tanpa riwayat migrasi yang lengkap.
