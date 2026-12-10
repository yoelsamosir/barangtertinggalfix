import type { NextRequest } from "next/server";
import { queryParams } from "@/lib/api/request";
import { responData, tangani } from "@/lib/api/respon";
import { parseHalaman } from "@/lib/pagination";
import { daftarLaporanKehilangan } from "@/lib/queries/kehilangan";
import { filterLaporanKehilanganSchema } from "@/lib/validation/kehilangan";

/** PETUGAS — GET /api/petugas/kehilangan?status=&cari=&halaman= */
export async function GET(request: NextRequest) {
  return tangani(async () => {
    const q = queryParams(request);
    return responData(await daftarLaporanKehilangan(filterLaporanKehilanganSchema.parse(q), parseHalaman(q.halaman)));
  });
}
