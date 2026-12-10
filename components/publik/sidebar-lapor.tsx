import { Clock, FilePlus2, MessageCircle, PackageSearch } from "lucide-react";
import Link from "next/link";
import { kelasTombol } from "@/components/ui/tombol";
import { INSTANSI } from "@/lib/aplikasi";
import { ROUTES } from "@/lib/routes";

const LANGKAH = [
  "Isi formulir: data diri, nama barang, dan ciri-cirinya.",
  "Simpan nomor laporan yang muncul.",
  "Petugas menghubungi Anda bila barang ditemukan.",
];

/**
 * Sidebar pengunjung di beranda: ajakan melaporkan barang tertinggal yang belum ada di daftar.
 * Desktop: kolom kanan yang ikut menempel saat digulir. HP: kartu ringkas di atas daftar barang.
 */
export function SidebarLapor() {
  return (
    <aside aria-labelledby="judul-sidebar-lapor" className="space-y-4 lg:sticky lg:top-6">
      <section className="rounded-2xl border border-aksen/50 bg-aksen-muda p-5">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand text-white">
            <PackageSearch aria-hidden className="size-5" />
          </span>
          <div>
            <h2 id="judul-sidebar-lapor" className="font-semibold">
              Barang Anda tidak ada di daftar?
            </h2>
            <p className="mt-1 text-sm text-aksen-tua">
              Laporkan barang tertinggal Anda. Petugas akan mencocokkannya dengan barang temuan yang masuk.
            </p>
          </div>
        </div>
        <Link href={ROUTES.laporKehilangan} className={kelasTombol("utama", "mt-4 w-full py-3 text-base")}>
          <FilePlus2 aria-hidden className="size-5" />
          Laporkan barang tertinggal
        </Link>

        <ol className="mt-5 hidden space-y-2 text-sm lg:block">
          {LANGKAH.map((langkah, i) => (
            <li key={langkah} className="flex gap-2">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-aksen text-xs font-semibold text-teks">
                {i + 1}
              </span>
              <span className="text-aksen-tua">{langkah}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="hidden rounded-2xl border border-garis bg-permukaan p-5 text-sm lg:block">
        <h2 className="font-semibold">Butuh bantuan?</h2>
        <ul className="mt-3 space-y-2">
          <li className="flex gap-2">
            <Clock aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
            <span>
              Jam layanan {INSTANSI.jamLayanan} di {INSTANSI.gedung}
            </span>
          </li>
          <li className="flex gap-2">
            <MessageCircle aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
            <a
              href={INSTANSI.whatsapp.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-brand hover:underline"
            >
              WhatsApp {INSTANSI.whatsapp.tampil}
            </a>
          </li>
        </ul>
      </section>
    </aside>
  );
}
