import "server-only";
import { pastikanPetugas } from "@/lib/auth";
import { LOST_REPORT_STATUS_LABEL } from "@/lib/domain";
import { buatLaporanKehilangan, simpanStatusLaporanKehilangan } from "@/lib/mutations/kehilangan";
import { gagalValidasi, ok, type Hasil } from "@/lib/result";
import { revalidasiDashboard } from "@/lib/revalidate";
import { ipKlien } from "@/lib/security/ip-klien";
import { ATURAN, batasi } from "@/lib/security/rate-limit";
import { verifikasiTurnstile } from "@/lib/security/turnstile";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { ajukanLaporanKehilanganSchema, perbaruiLaporanKehilanganSchema } from "@/lib/validation/kehilangan";

/**
 * PUBLIK — pengunjung melaporkan barang yang tertinggal (tanpa login).
 * Lapisan sama dengan klaim: validasi -> rate limit per IP -> Turnstile -> fungsi database.
 */
export async function ajukanLaporanKehilangan(input: unknown): Promise<Hasil<{ nomor_laporan: string }>> {
  const parsed = ajukanLaporanKehilanganSchema.safeParse(input);
  if (!parsed.success) return gagalValidasi(parsed.error);

  const ip = await ipKlien();

  const kuota = await batasi(ATURAN.laporanKehilanganPerIp, ip);
  if (!kuota.ok) return kuota;

  const captcha = await verifikasiTurnstile(parsed.data.captcha_token, ip);
  if (!captcha.ok) return captcha;

  const hasil = await buatLaporanKehilangan(createAdminClient(), parsed.data);
  if (!hasil.ok) return hasil;

  revalidasiDashboard();
  return ok(
    { nomor_laporan: hasil.data },
    "Laporan barang tertinggal terkirim. Petugas akan menghubungi Anda bila barang ditemukan.",
  );
}

/** PETUGAS — ubah status laporan (dicari / ditemukan / ditutup) beserta catatan. */
export async function perbaruiLaporanKehilangan(input: unknown): Promise<Hasil> {
  await pastikanPetugas();

  const parsed = perbaruiLaporanKehilanganSchema.safeParse(input);
  if (!parsed.success) return gagalValidasi(parsed.error);

  const hasil = await simpanStatusLaporanKehilangan(await createClient(), parsed.data);
  if (!hasil.ok) return hasil;

  revalidasiDashboard();
  return ok(undefined, `Status laporan: ${LOST_REPORT_STATUS_LABEL[parsed.data.status]}.`);
}
