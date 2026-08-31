# Deploy Admin Center Bebalek

## Fitur yang ditambahkan

- `/admin/dashboard`: metrik nyata dari PostgreSQL dan daftar registrasi/properti terbaru.
- `/admin/users`: melihat registrasi, search/filter, status verifikasi, role Customer/Partner, status ACTIVE/SUSPENDED/DISABLED.
- `/admin/properties`: daftar properti, status, jumlah kamar dan booking.
- `/admin/properties/new`: admin dapat menambahkan properti.
- `/admin/properties/[id]/edit`: admin dapat mengedit properti.
- API mutation admin terlindungi session admin.

## Database

Tahap ini tidak mengubah `prisma/schema.prisma`, jadi tidak memerlukan migration schema baru.
Data pengguna dan properti menggunakan tabel `User`, `Property`, `Region`, `Area`, dan `PropertyType` yang sudah ada.

Pastikan Vercel memiliki:

- `DATABASE_URL`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD_HASH`
- `ADMIN_SESSION_SECRET`
- `USER_SESSION_SECRET`

## Master data property

Sebelum admin menambahkan properti, tabel `Region`, `Area`, dan `PropertyType` harus memiliki data. Gunakan seed yang sudah ada atau Google CMS sync.

## Gambar properti

Tahap ini menerima `featuredImage` berupa URL (`https://...`) atau URL internal seperti `/api/media/google/...`.
Upload file binary/galeri visual akan dikerjakan pada modul media berikutnya.

## Role pengguna

Modul Registrasi dapat mengubah role publik antara `CUSTOMER` dan `PARTNER`.
Akun `ADMIN` dan `SUPER_ADMIN` dilindungi karena autentikasi `/admin` saat ini masih memakai konfigurasi admin server, bukan login User database.

## Hapus properti

Properti tanpa booking dapat dihapus. Jika sudah mempunyai booking, API akan menolak penghapusan dan admin harus mengubah status menjadi `INACTIVE` untuk mempertahankan histori transaksi.
