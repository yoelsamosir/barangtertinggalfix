import { MessageCircle, Phone } from "lucide-react";
import { kelasTombol } from "@/components/ui/tombol";
import { APLIKASI, INSTANSI } from "@/lib/aplikasi";
import { formatWaktu } from "@/lib/utils/tanggal";
import { tautanWhatsApp } from "@/lib/utils/whatsapp";

type Pelapor = {
  nama_pelapor: string;
  no_hp: string;
  nomor_laporan: string;
  nama_barang: string;
  created_at: string;
};

/** Identitas & kontak pelapor, plus tombol WhatsApp berisi pesan siap kirim. */
export function DataPelapor({ laporan }: { laporan: Pelapor }) {
  const pesan =
    `Halo ${laporan.nama_pelapor}, kami petugas ${APLIKASI.nama} ${INSTANSI.nama}. ` +
    `Terkait laporan barang tertinggal ${laporan.nomor_laporan} (${laporan.nama_barang}), `;

  return (
    <section aria-labelledby="judul-pelapor" className="space-y-4 rounded-xl border border-garis bg-permukaan p-5">
      <h2 id="judul-pelapor" className="font-semibold">
        Pelapor
      </h2>
      <dl className="space-y-2 text-sm">
        <div>
          <dt className="text-xs text-muted">Nama</dt>
          <dd className="font-medium">{laporan.nama_pelapor}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Nomor HP</dt>
          <dd className="font-mono">{laporan.no_hp}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Dilaporkan</dt>
          <dd>{formatWaktu(laporan.created_at)}</dd>
        </div>
      </dl>
      <div className="flex flex-wrap gap-2">
        <a
          href={tautanWhatsApp(laporan.no_hp, pesan)}
          target="_blank"
          rel="noopener noreferrer"
          className={kelasTombol("kedua")}
        >
          <MessageCircle aria-hidden className="size-4 text-sukses" /> Hubungi via WhatsApp
        </a>
        <a href={`tel:${laporan.no_hp}`} className={kelasTombol("polos")}>
          <Phone aria-hidden className="size-4" /> Telepon
        </a>
      </div>
    </section>
  );
}
