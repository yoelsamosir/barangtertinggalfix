import { Field, Select, Textarea } from "@/components/form/field";
import { FormHasil } from "@/components/form/form-hasil";
import { PesanForm } from "@/components/form/pesan-form";
import { TombolKirim } from "@/components/form/tombol-kirim";
import { OPSI_LOST_REPORT_STATUS, type LostReportStatus } from "@/lib/domain";
import { perbaruiLaporanKehilangan } from "@/lib/actions/kehilangan";

/** Ubah status & catatan laporan. Field = perbaruiLaporanKehilanganSchema: id, status, catatan. */
export function FormStatusKehilangan({
  id,
  status,
  catatan,
}: {
  id: string;
  status: LostReportStatus;
  catatan: string | null;
}) {
  return (
    <section aria-labelledby="judul-tindak-lanjut" className="rounded-xl border border-garis bg-permukaan p-5">
      <h2 id="judul-tindak-lanjut" className="font-semibold">
        Tindak lanjut
      </h2>
      <FormHasil action={perbaruiLaporanKehilangan} className="mt-4 space-y-4">
        <PesanForm />
        <input type="hidden" name="id" value={id} />
        <Field name="status" label="Status" wajib>
          <Select defaultValue={status} required>
            {OPSI_LOST_REPORT_STATUS.map((o) => (
              <option key={o.nilai} value={o.nilai}>
                {o.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          name="catatan"
          label="Catatan petugas"
          petunjuk="Mis. kode barang temuan yang cocok, hasil menghubungi pelapor. Hanya terlihat oleh petugas."
        >
          <Textarea rows={4} maxLength={1000} defaultValue={catatan ?? ""} />
        </Field>
        <TombolKirim teksProses="Menyimpan…" className="w-full">
          Simpan
        </TombolKirim>
      </FormHasil>
    </section>
  );
}
