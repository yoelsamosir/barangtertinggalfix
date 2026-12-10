import "server-only";
import { pastikanPetugas } from "@/lib/auth";
import { gagalMemuat, isIdTidakValid } from "@/lib/errors";
import { infoHalaman, rentangHalaman } from "@/lib/pagination";
import { filterCari } from "@/lib/supabase/filter";
import { urlSementaraFotoKehilangan } from "@/lib/storage/foto-kehilangan";
import { createClient } from "@/lib/supabase/server";
import type { FilterLaporanKehilangan } from "@/lib/validation/kehilangan";

/** Data laporan kehilangan untuk petugas. */

const KOLOM_CARI = ["nomor_laporan", "nama_pelapor", "nama_barang", "lokasi_kehilangan"] as const;

export async function daftarLaporanKehilangan(filter: FilterLaporanKehilangan, halaman = 1) {
  await pastikanPetugas();
  const supabase = await createClient();

  let query = supabase
    .from("lost_reports")
    .select("id, nomor_laporan, nama_pelapor, nama_barang, kategori, waktu_kehilangan, status, created_at", {
      count: "exact",
    })
    .order("created_at", { ascending: false })
    .range(...rentangHalaman(halaman));

  if (filter.status) query = query.eq("status", filter.status);

  const cari = filterCari(KOLOM_CARI, filter.cari);
  if (cari) query = query.or(cari);

  const { data, error, count } = await query;
  if (error) gagalMemuat("daftar laporan kehilangan", error);

  return { laporan: data, ...infoHalaman(count, halaman) };
}

export async function getLaporanKehilangan(id: string) {
  await pastikanPetugas();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("lost_reports")
    .select("*, penangan:profiles!lost_reports_ditangani_oleh_fkey(nama)")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    if (isIdTidakValid(error)) return null;
    gagalMemuat("detail laporan kehilangan", error);
  }
  if (!data) return null;

  return { ...data, foto_url: await urlSementaraFotoKehilangan(supabase, data.foto_path) };
}

/** Jumlah laporan yang barangnya masih dicari (angka di menu petugas). */
export async function jumlahLaporanDicari(): Promise<number> {
  await pastikanPetugas();
  const supabase = await createClient();

  const { count, error } = await supabase
    .from("lost_reports")
    .select("id", { count: "exact", head: true })
    .eq("status", "dicari");
  if (error) gagalMemuat("jumlah laporan kehilangan", error);

  return count ?? 0;
}
