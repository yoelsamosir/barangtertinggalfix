"use server";

import { redirect } from "next/navigation";
import { ambilFile, formToObject } from "@/lib/form";
import type { Hasil } from "@/lib/result";
import { denganInfo, ROUTES } from "@/lib/routes";
import * as layanan from "@/lib/services/kehilangan";
import { jalankan } from "./jalankan";

/**
 * PUBLIK. Field: nama_pelapor, no_hp, nama_barang, kategori, warna, waktu_kehilangan,
 * lokasi_kehilangan, ciri_barang, keterangan, foto (file, opsional), cf-turnstile-response
 */
export async function ajukanLaporanKehilangan(
  _prev: Hasil<{ nomor_laporan: string }> | null,
  formData: FormData,
): Promise<Hasil<{ nomor_laporan: string }>> {
  return layanan.ajukanLaporanKehilangan(formToObject(formData), ambilFile(formData, "foto"));
}

/** PETUGAS. Field: id, status, catatan. Berhasil -> kembali ke detail laporan dengan pesan. */
export async function perbaruiLaporanKehilangan(_prev: Hasil | null, formData: FormData): Promise<Hasil> {
  const isian = formToObject(formData);
  const hasil = await jalankan(() => layanan.perbaruiLaporanKehilangan(isian));
  if (hasil.ok) redirect(denganInfo(ROUTES.kehilanganDetail(isian.id), "diperbarui"));
  return hasil;
}
