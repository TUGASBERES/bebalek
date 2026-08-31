# Admin Center Users & Properties Design

## Tujuan
Membuat Admin Center Bebalek membaca data nyata dari PostgreSQL untuk registrasi pengguna serta menyediakan CRUD properti oleh admin tanpa mengubah schema Prisma yang sudah ada.

## Ruang Lingkup
1. Dashboard admin menampilkan metrik nyata: total pengguna, registrasi 7 hari, total properti, properti aktif/draft, dan booking aktif.
2. Halaman `/admin/users` menampilkan daftar registrasi dengan pencarian, filter role/status, detail verifikasi email/telepon, tanggal daftar, serta aksi ubah status dan role.
3. Halaman `/admin/properties` menampilkan seluruh properti dengan area, region, tipe, jumlah kamar, status, dan aksi edit/hapus.
4. Halaman `/admin/properties/new` dan `/admin/properties/[id]/edit` menyediakan form properti untuk admin.
5. API admin untuk update user dan CRUD property wajib memakai session admin yang sudah ada.
6. Properti baru default `DRAFT`; admin dapat memilih `ACTIVE` atau `INACTIVE` secara eksplisit.
7. Tidak ada upload binary pada tahap ini. `featuredImage` menggunakan URL/Google Drive media URL; modul upload file akan menjadi tahap terpisah.

## Arsitektur
- Server Components membaca data melalui Prisma agar halaman admin tidak perlu fetch tambahan.
- Mutasi menggunakan Route Handlers `/api/admin/users/[id]` dan `/api/admin/properties...`, semuanya memverifikasi `getAdminSession()`.
- Validasi input property/user dipisahkan ke helper murni di `src/lib/admin/*` supaya dapat diuji dengan Node test tanpa Next.js/Prisma runtime.
- `AdminShell` menjadi layout reusable untuk navigasi konsisten Dashboard, Pengguna, Properti, Google CMS.

## Keamanan
- Semua route admin mutation mengembalikan 401 bila session admin tidak valid.
- Role yang boleh diberikan: CUSTOMER, PARTNER, ADMIN; SUPER_ADMIN tidak dapat diberikan dari UI biasa.
- Admin tidak dapat menonaktifkan dirinya melalui layar pengguna jika email user sama dengan session email.
- Delete property diblokir bila property sudah memiliki booking; admin harus menonaktifkan property sebagai gantinya.

## Data Properti
Form mencakup region, area, property type, nama, slug, deskripsi singkat, deskripsi, alamat, kode pos, latitude, longitude, Google Place ID, check-in, check-out, featured image URL, Drive folder ID, Bebalek Pick, status.

## Pengujian
- Unit test helper admin untuk slug, validasi property, validasi update user, dan status display.
- Static inspection route/API setelah perubahan.
- `npm run test:admin` bila Node tersedia.
- `npm run typecheck`/`npm run build` hanya bila dependency tersedia; bila tidak, keterbatasan dilaporkan eksplisit.
