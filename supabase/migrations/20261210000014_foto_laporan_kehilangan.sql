-- =====================================================================
-- Migrasi 14 — FOTO (opsional) pada laporan barang tertinggal.
--
-- Pengunjung boleh melampirkan satu foto barangnya (mis. foto lama dari
-- galeri HP) agar petugas lebih mudah mencocokkan dengan barang temuan.
--
-- Foto disimpan di bucket PRIVAT 'foto-kehilangan':
--   - diunggah server dengan service_role (pengunjung tidak login);
--   - hanya petugas aktif yang dapat membaca, lewat signed URL;
--   - tidak pernah tampil di halaman publik.
-- =====================================================================

alter table public.lost_reports
  add column foto_path text unique;  -- path di bucket privat 'foto-kehilangan'

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('foto-kehilangan', 'foto-kehilangan', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Petugas melihat foto laporan kehilangan"
  on storage.objects for select to authenticated
  using (bucket_id = 'foto-kehilangan' and (select public.is_petugas()));

-- ---------------------------------------------------------------------
-- Fungsi pengajuan diganti: tambah parameter p_foto_path (opsional).
-- ---------------------------------------------------------------------
drop function public.ajukan_laporan_kehilangan(text, text, text, public.item_kategori, date, text, text, text, text);

create function public.ajukan_laporan_kehilangan(
  p_nama_pelapor       text,
  p_no_hp              text,
  p_nama_barang        text,
  p_kategori           public.item_kategori,
  p_waktu_kehilangan   date,
  p_lokasi_kehilangan  text,
  p_ciri_barang        text,
  p_warna              text default null,
  p_keterangan         text default null,
  p_foto_path          text default null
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

  -- foto harus benar-benar sudah ada di bucket
  if p_foto_path is not null and not exists (
    select 1 from storage.objects
    where bucket_id = 'foto-kehilangan' and name = p_foto_path
  ) then
    raise exception 'Foto laporan tidak ditemukan. Silakan unggah ulang.';
  end if;

  insert into public.lost_reports (
    nama_pelapor, no_hp, nama_barang, kategori, warna,
    waktu_kehilangan, lokasi_kehilangan, ciri_barang, keterangan, foto_path
  )
  values (
    btrim(p_nama_pelapor), p_no_hp, btrim(p_nama_barang), p_kategori, nullif(btrim(p_warna), ''),
    p_waktu_kehilangan, btrim(p_lokasi_kehilangan), btrim(p_ciri_barang), nullif(btrim(p_keterangan), ''),
    p_foto_path
  )
  returning nomor_laporan into v_nomor;

  return v_nomor;
end;
$$;

revoke execute on function
  public.ajukan_laporan_kehilangan(text, text, text, public.item_kategori, date, text, text, text, text, text)
from public, anon, authenticated;

grant execute on function
  public.ajukan_laporan_kehilangan(text, text, text, public.item_kategori, date, text, text, text, text, text)
to service_role;
