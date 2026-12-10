"use client";

import { CircleCheck } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useFormHasil } from "@/components/form/form-hasil";
import { kelasTombol } from "@/components/ui/tombol";
import { TombolSalin } from "@/components/ui/tombol-salin";
import { INSTANSI } from "@/lib/aplikasi";
import { ROUTES } from "@/lib/routes";

/**
 * Di dalam form laporan kehilangan: menampilkan isian (children) sampai
 * laporan terkirim, lalu menggantinya dengan nomor laporan & langkah selanjutnya.
 */
export function LaporanTerkirim({ children }: { children: ReactNode }) {
  const state = useFormHasil<{ nomor_laporan: string }>()?.state;
  if (!state?.ok) return children;

  return (
    <div role="status" className="rounded-xl border border-sukses/30 bg-permukaan p-6 text-center">
      <CircleCheck aria-hidden className="mx-auto size-12 text-sukses" />
      <h2 className="mt-3 text-xl font-semibold">Laporan barang tertinggal terkirim</h2>
      <p className="mt-4 text-sm text-muted">Nomor laporan Anda</p>
      <p className="mt-1 font-mono text-3xl font-bold tracking-wider text-brand">{state.data.nomor_laporan}</p>
      <div className="mt-3 flex justify-center">
        <TombolSalin teks={state.data.nomor_laporan} label="Salin nomor laporan" />
      </div>
      <p className="mt-4 rounded-lg bg-aksen-muda px-4 py-3 text-sm text-aksen-tua">
        <strong>Simpan nomor ini</strong> (catat atau tangkap layar) untuk menanyakan perkembangan laporan ke petugas.
      </p>

      <div className="mt-6 text-left text-sm">
        <p className="font-semibold">Langkah selanjutnya</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted">
          <li>Petugas mencocokkan laporan Anda dengan barang temuan yang masuk.</li>
          <li>Bila barang yang cocok ditemukan, petugas menghubungi nomor HP yang Anda isi.</li>
          <li>
            Sesekali periksa juga daftar barang temuan. Bila barang Anda muncul, ajukan klaim, lalu ambil di{" "}
            {INSTANSI.gedung} pada jam layanan ({INSTANSI.jamLayanan}).
          </li>
        </ol>
      </div>

      <Link href={ROUTES.beranda} className={kelasTombol("kedua", "mt-6")}>
        Lihat daftar barang temuan
      </Link>
    </div>
  );
}
