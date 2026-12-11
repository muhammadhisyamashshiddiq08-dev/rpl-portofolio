# Panduan Menghubungkan Portfolio ke Supabase

Ikuti urutan ini. Jangan pernah membagikan `service_role` / `secret key`.

## A. Buat project
1. Buka https://supabase.com/dashboard, login, lalu pilih **New project**.
2. Isi nama project, password database, dan region. Tunggu hingga project aktif.

## B. Jalankan SQL
1. Buka **SQL Editor** → **New query**.
2. Buka file `supabase/schema.sql` dari project ini dan salin seluruh isinya.
3. Tempel ke SQL Editor, lalu tekan **Run**. Script membuat tabel, bucket Storage, dan RLS policies.

## C. Buat akun admin
1. Buka **Authentication** → **Users** → **Add user** → **Create new user**.
2. Buat email dan password admin yang kuat.
3. Salin **UID** user yang dibuat.
4. Di SQL Editor jalankan query berikut dengan UID asli:

```sql
insert into public.portfolio_admins(user_id)
values ('GANTI_DENGAN_UID_USER');
```

Hanya UID yang terdaftar di tabel `portfolio_admins` yang dapat mengelola konten.

## D. Ambil URL dan publishable key
1. Buka **Project Settings** → **API Keys**.
2. Salin **Project URL** dan **Publishable key** (`sb_publishable_...`).
3. Jangan gunakan `service_role` atau `secret key` di browser, `.env.local`, atau GitHub.

## E. Isi konfigurasi lokal
Buat `.env.local` di folder utama project (salin `.env.example`) lalu isi:

```env
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxxx
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Simpan, lalu restart server:

```bash
npm run dev
```

## F. Tes koneksi
1. Buka `http://localhost:3000`, lalu `http://localhost:3000/admin`.
2. Login dengan akun admin pada langkah C.
3. Ubah satu bagian profil dan tekan **Simpan Perubahan**.
4. Refresh halaman utama; perubahan harus tampil.
5. Coba upload JPG/PNG/WebP. Periksa **Table Editor** → `portfolio_content` dan **Storage** → `portfolio-assets`.

## G. Jika login gagal
- `Invalid API key`: periksa Project URL dan publishable/anon key.
- `Invalid login credentials`: periksa email/password dan status user.
- Akun belum diberi hak admin: pastikan UID benar dan sudah masuk `portfolio_admins`.
- `permission denied` / RLS: jalankan kembali `supabase/schema.sql` dan periksa policies.
- Perubahan tidak tampil: tekan **Simpan Perubahan** dan baca pesan error dashboard.

## H. Deployment Vercel
Tambahkan `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, dan `NEXT_PUBLIC_SITE_URL` pada Vercel → Project → Settings → Environment Variables. Tambahkan `RESEND_API_KEY` dan `CONTACT_TO_EMAIL` hanya jika layanan email sudah dikonfigurasi. Setelah mengubah variabel, lakukan redeploy.
