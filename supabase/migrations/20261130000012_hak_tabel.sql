-- =====================================================================
-- Migrasi 12 — Hak tabel ditulis eksplisit.
-- Project Supabase baru tidak lagi memberi hak tabel otomatis ke anon,
-- authenticated, dan service_role. Migrasi 3 & 7 hanya mencabut hak dari
-- bawaan itu, sehingga di project baru petugas tidak bisa membaca profiles
-- (login ditolak "Akun petugas tidak aktif").
-- Hasilnya setara dengan project lama. RLS (migrasi 3) tetap lapisan kedua.
-- =====================================================================

-- service_role: server tepercaya (melewati RLS), seperti bawaan lama.
grant all on public.profiles, public.items, public.claims, public.returns,
             public.nomor_urut, public.rate_limit
  to service_role;

-- authenticated: hanya yang dipakai aplikasi; perubahan status klaim &
-- pengembalian tetap lewat fungsi alur (security definer).
grant select                         on public.profiles to authenticated;
grant update (nama)                  on public.profiles to authenticated;
grant select, insert, update, delete on public.items    to authenticated;
grant select                         on public.claims   to authenticated;
grant select                         on public.returns  to authenticated;

-- anon: tidak ada hak tabel; pengunjung hanya lewat fungsi publik (migrasi 4).
-- nomor_urut & rate_limit: hanya lewat fungsi security definer.
