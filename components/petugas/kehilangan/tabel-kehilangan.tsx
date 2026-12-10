import { SearchAlert } from "lucide-react";
import { TabelData, type Kolom } from "@/components/ui/tabel-data";
import { KATEGORI_LABEL } from "@/lib/domain";
import type { daftarLaporanKehilangan } from "@/lib/queries/kehilangan";
import { ROUTES } from "@/lib/routes";
import { formatTanggal, formatWaktu } from "@/lib/utils/tanggal";
import { BadgeStatusKehilangan } from "./badge-status-kehilangan";

type BarisLaporan = Awaited<ReturnType<typeof daftarLaporanKehilangan>>["laporan"][number];

const KOLOM: Kolom<BarisLaporan>[] = [
  {
    judul: "Nomor laporan",
    utama: true,
    isi: (l) => <span className="font-mono">{l.nomor_laporan}</span>,
  },
  {
    judul: "Barang",
    isi: (l) => (
      <>
        {l.nama_barang}
        <span className="block text-xs text-muted">{KATEGORI_LABEL[l.kategori]}</span>
      </>
    ),
  },
  { judul: "Pelapor", isi: (l) => l.nama_pelapor },
  { judul: "Tertinggal", isi: (l) => formatTanggal(l.waktu_kehilangan), kelas: "whitespace-nowrap" },
  { judul: "Dilaporkan", isi: (l) => formatWaktu(l.created_at), kelas: "whitespace-nowrap" },
  { judul: "Status", isi: (l) => <BadgeStatusKehilangan status={l.status} /> },
];

export function TabelKehilangan({ laporan, adaFilter }: { laporan: BarisLaporan[]; adaFilter: boolean }) {
  return (
    <TabelData
      label="Daftar laporan barang tertinggal"
      kolom={KOLOM}
      data={laporan}
      kunci={(l) => l.id}
      href={(l) => ROUTES.kehilanganDetail(l.id)}
      kosong={
        <>
          <SearchAlert aria-hidden className="mx-auto size-10 text-muted" />
          <p className="mt-3 font-semibold">
            {adaFilter ? "Tidak ada laporan yang cocok" : "Belum ada laporan barang tertinggal"}
          </p>
          <p className="mt-1 text-sm text-muted">
            {adaFilter
              ? "Ubah kata kunci atau filter."
              : "Laporan yang dikirim pengunjung lewat halaman Lapor barang tertinggal akan tampil di sini."}
          </p>
        </>
      }
    />
  );
}
