import { ShieldCheck } from "lucide-react";
import { Field, Input, Select, Textarea } from "@/components/form/field";
import { InputFoto } from "@/components/form/input-foto";
import { FormHasil } from "@/components/form/form-hasil";
import { PesanForm } from "@/components/form/pesan-form";
import { TombolKirim } from "@/components/form/tombol-kirim";
import { Turnstile } from "@/components/turnstile/turnstile";
import { ajukanLaporanKehilangan } from "@/lib/actions/kehilangan";
import { OPSI_KATEGORI } from "@/lib/domain";
import { hariIniWIB } from "@/lib/utils/tanggal";
import { LaporanTerkirim } from "./laporan-terkirim";

/** Form laporan kehilangan publik. Nama field = skema ajukanLaporanKehilanganSchema. */
export function FormKehilangan() {
  return (
    <FormHasil action={ajukanLaporanKehilangan}>
      <LaporanTerkirim>
        <div className="space-y-5 rounded-xl border border-garis bg-permukaan p-5 sm:p-6">
          <PesanForm />

          <fieldset className="space-y-5">
            <legend className="mb-4 font-semibold">Data pelapor</legend>
            <Field name="nama_pelapor" label="Nama lengkap" wajib>
              <Input autoComplete="name" maxLength={100} required />
            </Field>
            <Field
              name="no_hp"
              label="Nomor HP (WhatsApp)"
              wajib
              petunjuk="Petugas akan menghubungi nomor ini bila barang ditemukan. 10–13 digit, diawali 08."
            >
              <Input type="tel" inputMode="tel" autoComplete="tel" maxLength={20} required />
            </Field>
          </fieldset>

          <hr className="border-garis" />

          <fieldset className="space-y-5">
            <legend className="mb-4 font-semibold">Barang yang tertinggal</legend>
            <Field
              name="nama_barang"
              label="Nama barang"
              wajib
              petunjuk="Contoh: Dompet kulit, Payung lipat, Flashdisk"
            >
              <Input maxLength={100} required />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field name="kategori" label="Kategori" wajib>
                <Select defaultValue="" required>
                  <option value="" disabled>
                    Pilih kategori
                  </option>
                  {OPSI_KATEGORI.map((o) => (
                    <option key={o.nilai} value={o.nilai}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field name="warna" label="Warna">
                <Input maxLength={50} />
              </Field>
            </div>
            <Field name="waktu_kehilangan" label="Perkiraan tanggal tertinggal" wajib>
              <Input type="date" max={hariIniWIB()} required />
            </Field>
            <Field
              name="lokasi_kehilangan"
              label="Perkiraan lokasi tertinggal"
              wajib
              petunjuk="Contoh: Ruang Baca Lantai 2, loker, kantin, area parkir"
            >
              <Input maxLength={150} required />
            </Field>
            <Field
              name="ciri_barang"
              label="Ciri-ciri barang"
              wajib
              petunjuk="Merek, ukuran, isi, tanda khusus, goresan, gantungan, dll. Semakin rinci semakin mudah dicocokkan."
            >
              <Textarea maxLength={1000} rows={5} required />
            </Field>
            <Field
              name="foto"
              label="Foto barang"
              petunjuk="Opsional. Punya foto barang ini di galeri HP? Lampirkan agar petugas lebih mudah mencocokkan. Foto hanya dilihat petugas. JPG, PNG, atau WEBP."
            >
              <InputFoto />
            </Field>
            <Field name="keterangan" label="Keterangan tambahan">
              <Textarea maxLength={1000} rows={3} />
            </Field>
          </fieldset>

          <p className="flex gap-2 rounded-lg bg-latar p-3 text-xs text-muted">
            <ShieldCheck aria-hidden className="size-4 shrink-0 text-sukses" />
            Data Anda, termasuk nomor HP, hanya dipakai petugas untuk mencocokkan laporan dan menghubungi Anda.
          </p>

          <Turnstile />
          <TombolKirim teksProses="Mengirim laporan…" className="w-full py-3 text-base">
            Kirim laporan barang tertinggal
          </TombolKirim>
        </div>
      </LaporanTerkirim>
    </FormHasil>
  );
}
