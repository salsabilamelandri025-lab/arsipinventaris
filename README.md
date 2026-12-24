# ARSIP UNIMUS — Sistem Pengarsipan Inventaris Digital

Struktur proyek telah dipisahkan antara **Web Admin**, **Mobile App**, dan **Supabase SQL** mengikuti pola struktur terpisah seperti contoh `Sipeta`:

```text
magang54/
├── ArsipApp/              # Mobile App (Expo Router) — Admin, Mahasiswa, Dosen
├── ArsipWeb/              # Web Admin (React + Vite) — Khusus Admin
├── supabase/              # Skema SQL, seed data, dan RLS / Storage policies
├── Arsip.code-workspace   # Buka file ini untuk membuka semuanya dalam 1 jendela
└── README.md
```

> **Membuka semua proyek dalam 1 jendela:** Di VS Code / Antigravity, pilih **File → Open Workspace from File…** lalu buka `Arsip.code-workspace` (atau langsung **File → Open Folder…** pada folder `magang54`).

---

## 1. Setup Database & Storage (`supabase/`)

Jalankan file SQL berikut di **Supabase SQL Editor** secara berurutan:
1. `supabase/schema.sql` — memastikan kolom tabel `arsip` lengkap serta membuat tabel opsional `kategori_master` dan `lokasi_rak`.
2. `supabase/policies.sql` — mengaktifkan Row Level Security (RLS) dan policy bucket Storage `arsip-pdf` (baca untuk user login, kelola penuh khusus Admin UID).
3. `supabase/seed.sql` *(opsional)* — mengisi contoh data awal inventaris.

---

## 2. Menjalankan Mobile App (`ArsipApp/`)

Aktor: **Admin (Email), Mahasiswa (NIM), Dosen (NIDN)**

```powershell
cd ArsipApp
npm install
npx expo start
```

Variabel environment di `ArsipApp/.env`:
```env
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
```

---

## 3. Menjalankan Web Admin (`ArsipWeb/`)

Aktor: **Hanya Admin** (tervalidasi `ADMIN_UID` saat login dan pengecekan sesi)

```powershell
cd ArsipWeb
# Buat file .env dengan nilai URL & ANON_KEY Supabase yang sama
npm install
npm run dev
```

Variabel environment di `ArsipWeb/.env`:
```env
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

Build produksi Web Admin:
```powershell
npm run build
```

---

## 4. Perbaikan Utama Dibanding Proyek Lama

1. **Web & Mobile terpisah penuh** tanpa lagi mencampur `Platform.OS === "web"` atau `window.alert`.
2. **Validasi Admin di Web Login**: akun Mahasiswa/Dosen ditolak otomatis jika mencoba masuk ke `ArsipWeb/`.
3. **Dashboard Admin nyata**: statistik inventaris (total, aktif, kondisi rusak, ber-PDF, distribusi kategori & lokasi/rak).
4. **Halaman detail arsip khusus**: `ArsipApp/app/arsip/[id].tsx` dan `ArsipWeb/src/pages/DetailArsip.tsx` lengkap dengan aksi PDF.
5. **Master Kategori/Lokasi & Laporan Rekap**: fitur cetak / export CSV inventaris langsung dari Web Admin.
