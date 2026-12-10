import { bacaBody, type KonteksId } from "@/lib/api/request";
import { respon, responDataAtau404, tangani } from "@/lib/api/respon";
import { getLaporanKehilangan } from "@/lib/queries/kehilangan";
import { perbaruiLaporanKehilangan } from "@/lib/services/kehilangan";

/** PETUGAS — GET /api/petugas/kehilangan/:id */
export async function GET(_request: Request, { params }: KonteksId) {
  return tangani(async () => {
    const { id } = await params;
    return responDataAtau404(await getLaporanKehilangan(id), "Laporan kehilangan");
  });
}

/** PETUGAS — PATCH /api/petugas/kehilangan/:id { status: 'dicari'|'ditemukan'|'ditutup', catatan } */
export async function PATCH(request: Request, { params }: KonteksId) {
  return tangani(async () => {
    const { id } = await params;
    const body = await bacaBody(request);
    if (!body.ok) return respon(body);
    return respon(await perbaruiLaporanKehilangan({ ...body.data.isian, id }));
  });
}
