# Personal Portfolio — Pelajar SMK RPL

Starter website portofolio berbasis Next.js App Router, TypeScript, Tailwind CSS v4, Framer Motion, Lucide React, dan Supabase.

## Fitur yang tersedia

- Landing page responsif dengan dark/light mode, navigasi mobile, progress scroll, animasi, pencarian dan filter proyek.
- Tepat 9 proyek demo awal, detail proyek, tautan demo/GitHub, dan label DATA DEMO.
- Skills dapat dikelola dari admin.
- Dashboard `/admin` untuk login, mengedit profil/kontak, skills, CRUD proyek, CRUD sertifikat, upload foto/CV/thumbnail/sertifikat.
- Data konten disimpan sebagai JSONB di Supabase; file disimpan di Supabase Storage.
- Admin allowlist melalui tabel `portfolio_admins` dan RLS.
- Contact form API dengan validasi Zod dan integrasi Resend.
- Metadata, Open Graph, `sitemap.xml`, dan `robots.txt`.

## 1. Prasyarat

- Node.js 20.9 atau lebih baru.
- npm.
- Akun Supabase.
- Akun Resend (opsional, untuk form kontak).

## 2. Instalasi lokal

```bash
npm install
cp .env.example .env.local
npm run dev
```

Buka `http://localhost:3000`. Isi `.env.local` dengan URL dan publishable key Supabase. Lihat `SUPABASE-SETUP.md` untuk panduan langkah demi langkah. Restart server setelah mengubah environment variables.

## 3. Setup Supabase

Panduan lengkap tersedia pada file **[SUPABASE-SETUP.md](./SUPABASE-SETUP.md)**.

1. Buat project baru di Supabase.
2. Buka **SQL Editor**.
3. Jalankan seluruh isi `supabase/schema.sql`.
4. Buka **Authentication → Users**, lalu buat user admin (email/password) atau invite email admin.
5. Salin UUID user tersebut.
6. Jalankan query berikut dengan UUID asli:

```sql
insert into public.portfolio_admins(user_id)
values ('UUID_USER_ADMIN');
```

7. Pastikan bucket `portfolio-assets` dibuat oleh SQL sebagai public bucket. Batas upload 10 MB dan MIME yang diizinkan JPG, PNG, WebP, PDF.
8. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (atau `NEXT_PUBLIC_SUPABASE_ANON_KEY` lama) pada `.env.local`.

**Penting:** jangan pernah menaruh `service_role` key di variabel `NEXT_PUBLIC_*`, browser, GitHub, atau kode frontend. Versi ini tidak memerlukan service role key.

## 4. Login dan kelola website

- Jalankan website, buka `/admin`.
- Login menggunakan user Supabase yang UUID-nya sudah dimasukkan ke `portfolio_admins`.
- Pilih tab Profil & Kontak, Skills, Proyek, atau Sertifikat.
- Upload file, periksa preview, lalu tekan **Simpan Perubahan**.
- Data konten tersimpan di tabel `portfolio_content` dan file berada di bucket `portfolio-assets`.

Akun Supabase yang tidak ada di `portfolio_admins` tidak akan mendapat akses pengelolaan. RLS di database juga membatasi operasi tulis hanya untuk UUID admin terdaftar.

## 5. Form kontak (Resend)

1. Buat akun Resend dan verifikasi domain pengirim sesuai instruksi Resend.
2. Buat API key.
3. Isi `RESEND_API_KEY` dan `CONTACT_TO_EMAIL`.
4. Perbarui alamat `from` pada `app/api/contact/route.ts` menjadi alamat domain yang telah diverifikasi di Resend. `onboarding@resend.dev` hanya untuk pengujian terbatas.

Tanpa konfigurasi email, API mengembalikan status gagal/503 dan form tidak menampilkan pesan sukses palsu.

## 6. Build dan deploy Vercel

```bash
npm run typecheck
npm run build
```

1. Push source code ke GitHub.
2. Import repository pada Vercel.
3. Tambahkan seluruh environment variables yang dibutuhkan pada Project Settings → Environment Variables.
4. Deploy. Setelah mengubah environment variables, lakukan redeploy.
5. Isi `NEXT_PUBLIC_SITE_URL` dengan URL production atau custom domain.
6. Uji `/`, `/admin`, upload, penyimpanan, serta contact form setelah deploy.

## Catatan

- Konten awal menggunakan data contoh. Persentase skill adalah placeholder; ubah sesuai kemampuan nyata.
- Sembilan proyek awal ditandai `DATA DEMO`. Jangan mempresentasikannya sebagai karya asli sebelum diganti.
- Isi sertifikat hanya dengan sertifikat yang benar-benar dimiliki.
- Foto avatar contoh dapat diganti dari dashboard.
- `sitemap.xml` menggunakan `NEXT_PUBLIC_SITE_URL`; isi URL tersebut untuk mengaktifkannya.
- Lakukan audit keamanan dan uji semua alur pada project Supabase milik sendiri sebelum dipakai publik.
