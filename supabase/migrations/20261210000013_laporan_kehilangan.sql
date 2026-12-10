-- =====================================================================
-- Migrasi 13 — LAPORAN KEHILANGAN dari pengunjung.
--
-- Pengunjung yang belum menemukan barangnya di daftar dapat melapor.
-- Petugas mencocokkan laporan dengan barang temuan yang masuk, lalu
-- menghubungi pelapor.
--
--   dicari    : laporan baru / barang belum ditemukan
--   ditemukan : barang cocok sudah ditemukan, pelapor sudah/akan dihubungi
--   ditutup   : laporan selesai (barang diambil, dibatalkan, atau kedaluwarsa)
--
-- Akses mengikuti pola klaim:
--   anon          : tidak punya akses tabel; laporan hanya lewat server (service_role).
--   authenticated : petugas aktif membaca; status diubah lewat fungsi.
-- =====================================================================

create type public.lost_report_status as enum ('dicari', 'ditemukan', 'ditutup');

create table public.lost_reports (
  id                 uuid primary key default gen_random_uuid(),
  nomor_laporan      text not null unique default '',  -- diisi trigger: LHL-2026-001
  nama_pelapor       text not null check (char_length(btrim(nama_pelapor)) between 1 and 100),
  no_hp              text not null check (no_hp ~ '^08[0-9]{8,11}$'),
  nama_barang        text not null check (char_length(btrim(nama_barang)) between 1 and 100),
  kategori           public.item_kategori not null,
  warna              text check (char_length(warna) <= 50),
  waktu_kehilangan   date not null,
  lokasi_kehilangan  text not null check (char_length(btrim(lokasi_kehilangan)) between 1 and 150),
  ciri_barang        text not null check (char_length(btrim(ciri_barang)) between 1 and 1000),
  keterangan         text check (char_length(keterangan) <= 1000),
  status             public.lost_report_status not null default 'dicari',
  catatan_petugas    text check (char_length(catatan_petugas) <= 1000),
  ditangani_oleh     uuid references public.profiles (id) on delete set null,
  ditangani_pada     timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index lost_reports_status_idx   on public.lost_reports (status, created_at desc);
create index lost_reports_kategori_idx on public.lost_reports (kategori);

-- ---------------------------------------------------------------------
-- Penomoran & waktu
-- ---------------------------------------------------------------------
create function public.lost_reports_sebelum_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.nomor_laporan  := public.buat_nomor('LHL');
  new.status         := 'dicari';
  new.ditangani_oleh := null;
  new.ditangani_pada := null;
  new.created_at     := now();
  new.updated_at     := now();
  return new;
end;
$$;

create trigger lost_reports_sebelum_insert
  before insert on public.lost_reports
  for each row execute function public.lost_reports_sebelum_insert();

create trigger lost_reports_set_updated_at
  before update on public.lost_reports
  for each row execute function public.set_updated_at();

revoke execute on function public.lost_reports_sebelum_insert() from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- Akses tabel & RLS
-- ---------------------------------------------------------------------
alter table public.lost_reports enable row level security;

revoke all on public.lost_reports from anon, authenticated;
grant  all on public.lost_reports to service_role;
grant  select on public.lost_reports to authenticated;

create policy "Petugas melihat laporan kehilangan"
  on public.lost_reports for select to authenticated
  using ((select public.is_petugas()));

-- ---------------------------------------------------------------------
-- PUBLIK (lewat server): pengunjung membuat laporan.
-- Mengembalikan nomor laporan (LHL-2026-001).
-- ---------------------------------------------------------------------
create function public.ajukan_laporan_kehilangan(
  p_nama_pelapor       text,
  p_no_hp              text,
  p_nama_barang        text,
  p_kategori           public.item_kategori,
  p_waktu_kehilangan   date,
  p_lokasi_kehilangan  text,
  p_ciri_barang        text,
  p_warna              text default null,
  p_keterangan         text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_nomor text;
begin
  if p_waktu_kehilangan > (now() at time zone 'Asia/Jakarta')::date then
    raise exception 'Perkiraan waktu kehilangan tidak boleh di masa depan.';
  end if;

  -- batas sederhana anti-spam per nomor HP
  if (select count(*) from public.lost_reports where no_hp = p_no_hp and status = 'dicari') >= 3 then
    raise exception 'Masih ada 3 laporan yang sedang dicari untuk nomor HP ini. Silakan hubungi petugas.';
  end if;

  insert into public.lost_reports (
    nama_pelapor, no_hp, nama_barang, kategori, warna,
    waktu_kehilangan, lokasi_kehilangan, ciri_barang, keterangan
  )
  values (
    btrim(p_nama_pelapor), p_no_hp, btrim(p_nama_barang), p_kategori, nullif(btrim(p_warna), ''),
    p_waktu_kehilangan, btrim(p_lokasi_kehilangan), btrim(p_ciri_barang), nullif(btrim(p_keterangan), '')
  )
  returning nomor_laporan into v_nomor;

  return v_nomor;
end;
$$;

revoke execute on function
  public.ajukan_laporan_kehilangan(text, text, text, public.item_kategori, date, text, text, text, text)
from public, anon, authenticated;

grant execute on function
  public.ajukan_laporan_kehilangan(text, text, text, public.item_kategori, date, text, text, text, text)
to service_role;

-- ---------------------------------------------------------------------
-- PETUGAS: ubah status & catatan laporan.
-- ---------------------------------------------------------------------
create function public.perbarui_laporan_kehilangan(
  p_id       uuid,
  p_status   public.lost_report_status,
  p_catatan  text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_petugas() then
    raise exception 'Akses ditolak.' using errcode = '42501';
  end if;

  update public.lost_reports
     set status          = p_status,
         catatan_petugas = nullif(btrim(p_catatan), ''),
         ditangani_oleh  = auth.uid(),
         ditangani_pada  = now()
   where id = p_id;

  if not found then
    raise exception 'Laporan kehilangan tidak ditemukan.' using errcode = 'P0002';
  end if;
end;
$$;

revoke execute on function public.perbarui_laporan_kehilangan(uuid, public.lost_report_status, text)
from public, anon;

grant execute on function public.perbarui_laporan_kehilangan(uuid, public.lost_report_status, text)
to authenticated;
