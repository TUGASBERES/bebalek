# Admin Center Users & Properties Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Menghubungkan Admin Center Bebalek ke data registrasi nyata dan menyediakan CRUD properti untuk admin.

**Architecture:** Server Components membaca Prisma langsung untuk halaman admin. Route Handlers yang terlindungi session admin menangani mutasi. Validasi/normalisasi dipisahkan sebagai fungsi murni dan diuji dengan Node test.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Prisma 7/PostgreSQL, Node test runner.

**Spec:** `docs/superpowers/specs/2026-08-31-admin-center-users-properties-design.md`

## Global Constraints
- Tidak mengubah schema Prisma pada tahap ini.
- Tidak menambah dependency npm baru.
- Semua mutasi admin wajib membutuhkan `getAdminSession()`.
- Properti baru default `DRAFT`.
- Tidak ada binary file upload pada tahap ini; gambar memakai URL.

---

### Task 1: Admin validation helpers
**Files:**
- Create: `src/lib/admin/validation.ts`
- Test: `tests/admin/validation.test.mjs`

**Interfaces:**
- Produces: `normalizeSlug`, `parsePropertyInput`, `parseUserAdminUpdate`, `formatUserRegistrationStatus`.

- [x] Tulis test yang gagal untuk slug, property validation, dan user update.
- [x] Jalankan `node --experimental-strip-types --test tests/admin/validation.test.mjs` dan pastikan gagal karena modul belum ada.
- [x] Implementasikan helper minimal hingga test lulus.
- [x] Jalankan ulang test sampai 0 failure.

### Task 2: Reusable AdminShell/navigation
**Files:**
- Create: `src/components/admin/AdminShell.tsx`
- Modify: `src/components/admin/AdminMobileNav.tsx`
- Modify: `src/app/admin/dashboard/page.tsx`
- Modify: `src/app/admin/google/page.tsx`

**Interfaces:**
- Produces: layout admin konsisten dengan nav Dashboard, Pengguna, Properti, Google CMS.

- [x] Buat komponen shell dengan active path.
- [x] Pindahkan sidebar/topbar yang berulang ke shell.
- [x] Update mobile navigation.

### Task 3: Live admin dashboard
**Files:**
- Modify: `src/app/admin/dashboard/page.tsx`

**Interfaces:**
- Consumes: Prisma `user`, `property`, `booking`.
- Produces: metrik nyata dan registrasi/properti terbaru.

- [x] Query count dan recent data secara paralel.
- [x] Render metrik, pengguna terbaru, properti terbaru.
- [x] Jika DATABASE_URL tidak tersedia, tampilkan pesan konfigurasi tanpa crash.

### Task 4: User registration management
**Files:**
- Create: `src/app/admin/users/page.tsx`
- Create: `src/components/admin/UserAdminActions.tsx`
- Create: `src/app/api/admin/users/[id]/route.ts`

**Interfaces:**
- PATCH `/api/admin/users/:id` body `{ role?, status? }`.

- [x] Render tabel users dengan search/filter query params.
- [x] Tambah client action role/status.
- [x] Lindungi API dengan admin session dan validasi helper.
- [x] Cegah self-disable berdasarkan email session.

### Task 5: Property list and CRUD API
**Files:**
- Create: `src/app/admin/properties/page.tsx`
- Create: `src/app/api/admin/properties/route.ts`
- Create: `src/app/api/admin/properties/[id]/route.ts`

**Interfaces:**
- POST `/api/admin/properties` untuk create.
- PATCH `/api/admin/properties/:id` untuk update.
- DELETE `/api/admin/properties/:id` untuk delete tanpa booking.

- [x] Render property list dengan region/area/type/rooms/status.
- [x] Implement create/update/delete dengan session dan validation.
- [x] Cegah delete property dengan booking.

### Task 6: Property form UI
**Files:**
- Create: `src/components/admin/PropertyForm.tsx`
- Create: `src/app/admin/properties/new/page.tsx`
- Create: `src/app/admin/properties/[id]/edit/page.tsx`

**Interfaces:**
- Consumes master Region/Area/PropertyType.
- Produces create/edit property forms ke API Task 5.

- [x] Form wajib menyaring Area berdasarkan Region pada client.
- [x] Create mengarah kembali ke property list setelah berhasil.
- [x] Edit memuat nilai lama dan menyimpan PATCH.

### Task 7: Admin styling and verification
**Files:**
- Modify: `src/app/globals.css`
- Modify: `package.json`
- Modify: `README.md`

**Interfaces:**
- Produces: responsive tables/forms/status badges, `test:admin` script.

- [x] Tambah CSS tabel, toolbar, form, badge, empty state.
- [x] Tambah `test:admin` ke package.json.
- [x] Jalankan seluruh test auth + admin.
- [x] Coba typecheck/build: dependency npm tidak tersedia di sandbox; `npm install` timeout, sehingga full build tidak dapat dijalankan lokal.
- [x] Paketkan ZIP final.
