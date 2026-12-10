import "server-only";
import { gagalDb } from "@/lib/errors";
import { ok, type Hasil } from "@/lib/result";
import type { Supabase } from "@/lib/supabase/types";
import type { AjukanLaporanKehilanganInput, PerbaruiLaporanKehilanganInput } from "@/lib/validation/kehilangan";

/** Operasi tulis laporan kehilangan — lewat fungsi database (migrasi 13). */

/**
 * Wajib dipanggil dengan klien service_role (createAdminClient):
 * fungsi ajukan_laporan_kehilangan sengaja tidak bisa dipanggil anon.
 * Mengembalikan nomor laporan, mis. LHL-2026-001.
 */
export async function buatLaporanKehilangan(
  admin: Supabase,
  input: AjukanLaporanKehilanganInput & { foto_path: string | null },
): Promise<Hasil<string>> {
  const { data, error } = await admin.rpc("ajukan_laporan_kehilangan", {
    p_nama_pelapor: input.nama_pelapor,
    p_no_hp: input.no_hp,
    p_nama_barang: input.nama_barang,
    p_kategori: input.kategori,
    p_warna: input.warna ?? undefined,
    p_waktu_kehilangan: input.waktu_kehilangan,
    p_lokasi_kehilangan: input.lokasi_kehilangan,
    p_ciri_barang: input.ciri_barang,
    p_keterangan: input.keterangan ?? undefined,
    p_foto_path: input.foto_path ?? undefined,
  });

  if (error) return gagalDb(error, "Gagal mengirim laporan kehilangan.");
  return ok(data);
}

export async function simpanStatusLaporanKehilangan(
  supabase: Supabase,
  input: PerbaruiLaporanKehilanganInput,
): Promise<Hasil> {
  const { error } = await supabase.rpc("perbarui_laporan_kehilangan", {
    p_id: input.id,
    p_status: input.status,
    p_catatan: input.catatan ?? undefined,
  });

  if (error) return gagalDb(error, "Gagal memperbarui laporan kehilangan.");
  return ok();
}
