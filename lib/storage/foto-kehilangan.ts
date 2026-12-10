import "server-only";
import { BUCKET, SIGNED_URL_TTL_DETIK } from "@/lib/config";
import { ok, type Hasil } from "@/lib/result";
import type { Supabase } from "@/lib/supabase/types";
import { hapusFile, unggahFoto } from "./unggah";

/**
 * Foto laporan barang tertinggal dari pengunjung — bucket PRIVAT.
 * Diunggah server dengan service_role; hanya petugas yang dapat melihat.
 */

/** Tanpa file -> ok(null), karena foto laporan tidak wajib. */
export async function unggahFotoKehilangan(admin: Supabase, file: File | null): Promise<Hasil<string | null>> {
  if (!file) return ok(null);
  return unggahFoto(admin, BUCKET.fotoKehilangan, file);
}

export async function hapusFotoKehilangan(admin: Supabase, path: string | null) {
  await hapusFile(admin, BUCKET.fotoKehilangan, path);
}

/** URL sementara untuk menampilkan foto kepada petugas. */
export async function urlSementaraFotoKehilangan(supabase: Supabase, path: string | null): Promise<string | null> {
  if (!path) return null;
  const { data, error } = await supabase.storage
    .from(BUCKET.fotoKehilangan)
    .createSignedUrl(path, SIGNED_URL_TTL_DETIK);

  if (error) console.error("[storage] signed url foto kehilangan", error);
  return data?.signedUrl ?? null;
}
