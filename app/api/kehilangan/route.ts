import { bacaBody } from "@/lib/api/request";
import { respon, tangani } from "@/lib/api/respon";
import { ajukanLaporanKehilangan } from "@/lib/services/kehilangan";

/**
 * PUBLIK — POST /api/kehilangan (wajib captcha_token Turnstile).
 * JSON, atau multipart/form-data bila melampirkan foto (field "foto").
 */
export async function POST(request: Request) {
  return tangani(async () => {
    const body = await bacaBody(request);
    if (!body.ok) return respon(body);
    return respon(await ajukanLaporanKehilangan(body.data.isian, body.data.file("foto")), 201);
  });
}
