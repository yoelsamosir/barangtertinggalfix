import { z } from "zod";
import { KATEGORI, LOST_REPORT_STATUS } from "@/lib/domain";
import { normalisasiNoHp, POLA_NO_HP } from "@/lib/utils/no-hp";
import { captchaToken, filterOpsional, kataKunci, tanggalLampau, teksOpsional, teksWajib, uuid } from "./common";

/** Laporan kehilangan dari pengunjung (barang belum ada di daftar temuan). */
export const ajukanLaporanKehilanganSchema = z.object({
  captcha_token: captchaToken,
  nama_pelapor: teksWajib("Nama lengkap", 100),
  no_hp: z
    .string({ error: "Nomor HP wajib diisi." })
    .transform(normalisasiNoHp)
    .pipe(z.string().regex(POLA_NO_HP, "Nomor HP harus 10–13 digit dan diawali 08. Contoh: 081234567890.")),
  nama_barang: teksWajib("Nama barang", 100),
  kategori: z.enum(KATEGORI, { error: "Pilih kategori barang." }),
  warna: teksOpsional("Warna", 50),
  waktu_kehilangan: tanggalLampau("Perkiraan tanggal tertinggal"),
  lokasi_kehilangan: teksWajib("Perkiraan lokasi tertinggal", 150),
  ciri_barang: teksWajib("Ciri-ciri barang", 1000),
  keterangan: teksOpsional("Keterangan tambahan", 1000),
});

export const perbaruiLaporanKehilanganSchema = z.object({
  id: uuid("Laporan"),
  status: z.enum(LOST_REPORT_STATUS, { error: "Status tidak valid." }),
  catatan: teksOpsional("Catatan petugas", 1000),
});

export const filterLaporanKehilanganSchema = z.object({
  cari: kataKunci,
  status: filterOpsional(z.enum(LOST_REPORT_STATUS)),
});

export type AjukanLaporanKehilanganInput = z.infer<typeof ajukanLaporanKehilanganSchema>;
export type PerbaruiLaporanKehilanganInput = z.infer<typeof perbaruiLaporanKehilanganSchema>;
export type FilterLaporanKehilangan = z.infer<typeof filterLaporanKehilanganSchema>;
