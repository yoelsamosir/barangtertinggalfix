import { SearchX } from "lucide-react";
import { ChipFilter } from "@/components/filter/chip-filter";
import { KolomCari } from "@/components/filter/kolom-cari";
import { KartuBarang } from "@/components/publik/kartu-barang";
import { ProsedurKlaim } from "@/components/publik/prosedur-klaim";
import { SidebarLapor } from "@/components/publik/sidebar-lapor";
import { Paginasi } from "@/components/ui/paginasi";
import { TautanAksi } from "@/components/ui/tautan-aksi";
import { APLIKASI } from "@/lib/aplikasi";
import { KATEGORI_LABEL, OPSI_KATEGORI } from "@/lib/domain";
import { parseHalaman } from "@/lib/pagination";
import { cariBarangPublik } from "@/lib/queries/publik";
import { denganQuery, ROUTES } from "@/lib/routes";
import { filterBarangPublikSchema, type FilterBarangPublik } from "@/lib/validation/barang";

export default async function Beranda({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const filter = filterBarangPublikSchema.parse(params);
  const { barang, total, halaman, jumlahHalaman } = await cariBarangPublik(filter, parseHalaman(params.halaman));
  const adaFilter = Boolean(filter.cari || filter.kategori);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-10 px-4 py-8 sm:py-12">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-x-8 lg:gap-y-10">
        <section className="space-y-6 lg:col-start-1 lg:row-start-1">
          <div>
            <p className="text-sm font-semibold text-brand">{APLIKASI.instansi}</p>
            <h1 className="mt-1 text-3xl font-bold sm:text-4xl">{APLIKASI.nama}</h1>
            <p className="mt-2 max-w-2xl text-muted">
              Ada barang yang tertinggal saat berkunjung ke perpustakaan? Cari barang Anda di daftar barang temuan, lalu
              ajukan klaim. Belum ada di daftar? Laporkan barang tertinggal Anda.
            </p>
          </div>
          <div className="space-y-4">
            <KolomCari
              action={ROUTES.beranda}
              nilai={filter.cari}
              label="Cari barang"
              placeholder="Contoh: dompet hitam, payung"
              pertahankan={{ kategori: filter.kategori }}
            />
            <ChipFilter
              label="Kategori"
              opsi={OPSI_KATEGORI}
              aktif={filter.kategori}
              href={(kategori) => denganQuery(ROUTES.beranda, { cari: filter.cari, kategori })}
            />
          </div>
        </section>

        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-stretch">
          <SidebarLapor />
        </div>

        <section aria-labelledby="judul-daftar" className="space-y-4 lg:col-start-1 lg:row-start-2">
          <h2 id="judul-daftar" className="text-lg font-semibold">
            {judulDaftar(filter)}
            <span className="ml-2 text-sm font-normal text-muted">({total} barang)</span>
          </h2>

          {barang.length === 0 ? (
            <HasilKosong adaFilter={adaFilter} />
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {barang.map((b) => (
                <li key={b.id} className="flex">
                  <KartuBarang barang={b} />
                </li>
              ))}
            </ul>
          )}

          <Paginasi
            halaman={halaman}
            jumlahHalaman={jumlahHalaman}
            href={(n) => denganQuery(ROUTES.beranda, { ...filter, halaman: n > 1 ? n : undefined })}
          />
        </section>
      </div>

      <ProsedurKlaim />
    </main>
  );
}

function judulDaftar(filter: FilterBarangPublik): string {
  const kategori = filter.kategori ? ` kategori ${KATEGORI_LABEL[filter.kategori]}` : "";
  if (filter.cari) return `Hasil pencarian “${filter.cari}”${kategori}`;
  return `Barang temuan${kategori}`;
}

function HasilKosong({ adaFilter }: { adaFilter: boolean }) {
  return (
    <div className="rounded-xl border border-dashed border-garis bg-permukaan px-6 py-12 text-center">
      <SearchX aria-hidden className="mx-auto size-10 text-muted" />
      <p className="mt-3 font-semibold">{adaFilter ? "Barang tidak ditemukan" : "Belum ada barang temuan"}</p>
      <p className="mt-1 text-sm text-muted">
        {adaFilter
          ? "Coba kata kunci lain atau pilih kategori “Semua”. Bila belum ada juga, laporkan barang tertinggal Anda agar petugas bisa mengabari."
          : "Saat ini tidak ada barang temuan yang tercatat. Ada barang Anda yang tertinggal? Laporkan di sini."}
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-x-6">
        {adaFilter && <TautanAksi href={ROUTES.beranda}>Tampilkan semua barang</TautanAksi>}
        <TautanAksi href={ROUTES.laporKehilangan}>Lapor barang tertinggal</TautanAksi>
      </div>
    </div>
  );
}
