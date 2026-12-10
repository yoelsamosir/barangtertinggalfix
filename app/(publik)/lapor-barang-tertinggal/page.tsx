import type { Metadata } from "next";
import Link from "next/link";
import { FormKehilangan } from "@/components/publik/form-kehilangan";
import { TautanKembali } from "@/components/ui/tautan-kembali";
import { ROUTES } from "@/lib/routes";

const DESKRIPSI = "Barang Anda tertinggal di perpustakaan dan belum ada di daftar barang temuan? Laporkan di sini.";

export const metadata: Metadata = {
  title: "Lapor barang tertinggal",
  description: DESKRIPSI,
  openGraph: { title: "Lapor barang tertinggal", description: DESKRIPSI, url: ROUTES.laporKehilangan },
};

export default function LaporBarangTertinggalPage() {
  return (
    <main className="mx-auto w-full max-w-2xl space-y-6 px-4 py-8">
      <TautanKembali href={ROUTES.beranda}>Kembali ke daftar barang</TautanKembali>
      <div>
        <h1 className="text-2xl font-semibold">Laporkan barang tertinggal</h1>
        <p className="mt-1 text-sm text-muted">
          Belum menemukan barang Anda di daftar barang temuan? Isi laporan berikut. Petugas akan mencocokkannya dengan
          barang yang masuk dan menghubungi Anda bila ditemukan.
        </p>
        <p className="mt-2 text-sm text-muted">
          Sudah melihat barang Anda di daftar?{" "}
          <Link href={ROUTES.beranda} className="font-medium text-brand hover:underline">
            Ajukan klaim dari halaman barang
          </Link>{" "}
          saja.
        </p>
      </div>
      <FormKehilangan />
    </main>
  );
}
