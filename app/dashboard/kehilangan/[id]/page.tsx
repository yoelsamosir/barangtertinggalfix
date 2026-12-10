import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { ImageOff, LockKeyhole } from "lucide-react";
import { BadgeStatusKehilangan } from "@/components/petugas/kehilangan/badge-status-kehilangan";
import { DataPelapor } from "@/components/petugas/kehilangan/data-pelapor";
import { FormStatusKehilangan } from "@/components/petugas/kehilangan/form-status-kehilangan";
import { KepalaHalaman } from "@/components/ui/kepala-halaman";
import { PesanInfo } from "@/components/ui/pesan-info";
import { TautanAksi } from "@/components/ui/tautan-aksi";
import { TautanKembali } from "@/components/ui/tautan-kembali";
import { KATEGORI_LABEL } from "@/lib/domain";
import { getLaporanKehilangan } from "@/lib/queries/kehilangan";
import { denganQuery, PARAM_INFO, ROUTES } from "@/lib/routes";
import { formatTanggal, formatWaktu } from "@/lib/utils/tanggal";

export const metadata: Metadata = { title: "Detail laporan barang tertinggal" };

export default async function DetailLaporanKehilangan({
  params,
  searchParams,
}: PageProps<"/dashboard/kehilangan/[id]">) {
  const laporan = await getLaporanKehilangan((await params).id);
  if (!laporan) notFound();

  return (
    <>
      <div className="mb-4">
        <TautanKembali href={ROUTES.kehilangan}>Kembali ke daftar laporan</TautanKembali>
      </div>
      <KepalaHalaman judul={`Laporan ${laporan.nomor_laporan}`}>
        <BadgeStatusKehilangan status={laporan.status} />
      </KepalaHalaman>

      <PesanInfo info={(await searchParams)[PARAM_INFO]} daftar={{ diperbarui: "Laporan diperbarui." }} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          <section aria-labelledby="judul-barang" className="rounded-xl border border-garis bg-permukaan p-5">
            <h2 id="judul-barang" className="font-semibold">
              Barang yang tertinggal
            </h2>
            {laporan.foto_path && (
              <figure className="mt-4 space-y-2">
                {laporan.foto_url ? (
                  <a href={laporan.foto_url} target="_blank" rel="noopener noreferrer" className="block max-w-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element -- tautan sementara dari bucket privat */}
                    <img
                      src={laporan.foto_url}
                      alt={`Foto ${laporan.nama_barang} dari pelapor`}
                      className="aspect-[4/3] w-full rounded-lg border border-garis bg-latar object-cover"
                    />
                  </a>
                ) : (
                  <div className="flex aspect-[4/3] w-full max-w-sm flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-garis bg-latar text-sm text-muted">
                    <ImageOff aria-hidden className="size-8" /> Foto tidak dapat dimuat
                  </div>
                )}
                <figcaption className="flex gap-1.5 text-xs text-muted">
                  <LockKeyhole aria-hidden className="size-4 shrink-0" />
                  Foto dari pelapor, privat untuk petugas. Klik untuk memperbesar. Tautan berlaku 5 menit.
                </figcaption>
              </figure>
            )}
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <Data label="Nama barang">{laporan.nama_barang}</Data>
              <Data label="Kategori">{KATEGORI_LABEL[laporan.kategori]}</Data>
              <Data label="Warna">{laporan.warna ?? "—"}</Data>
              <Data label="Perkiraan tanggal tertinggal">{formatTanggal(laporan.waktu_kehilangan)}</Data>
              <Data label="Perkiraan lokasi" lebar>
                {laporan.lokasi_kehilangan}
              </Data>
              <Data label="Ciri-ciri barang" lebar>
                <span className="whitespace-pre-line">{laporan.ciri_barang}</span>
              </Data>
              {laporan.keterangan && (
                <Data label="Keterangan tambahan" lebar>
                  <span className="whitespace-pre-line">{laporan.keterangan}</span>
                </Data>
              )}
            </dl>
            <TautanAksi
              href={denganQuery(ROUTES.barang, { kategori: laporan.kategori, status: "tersimpan" })}
              className="mt-4"
            >
              {`Lihat barang temuan kategori ${KATEGORI_LABEL[laporan.kategori]}`}
            </TautanAksi>
          </section>
          <DataPelapor laporan={laporan} />
        </div>
        <aside className="space-y-6">
          <FormStatusKehilangan id={laporan.id} status={laporan.status} catatan={laporan.catatan_petugas} />
          {laporan.ditangani_pada && (
            <p className="text-xs text-muted">
              Terakhir diperbarui oleh {laporan.penangan?.nama ?? "petugas"} pada {formatWaktu(laporan.ditangani_pada)}.
            </p>
          )}
        </aside>
      </div>
    </>
  );
}

function Data({ label, lebar, children }: { label: string; lebar?: boolean; children: ReactNode }) {
  return (
    <div className={lebar ? "sm:col-span-2" : undefined}>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  );
}
