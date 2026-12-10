import type { Metadata } from "next";
import { FilterKehilangan } from "@/components/petugas/kehilangan/filter-kehilangan";
import { TabelKehilangan } from "@/components/petugas/kehilangan/tabel-kehilangan";
import { KepalaHalaman } from "@/components/ui/kepala-halaman";
import { Paginasi } from "@/components/ui/paginasi";
import { parseHalaman } from "@/lib/pagination";
import { daftarLaporanKehilangan } from "@/lib/queries/kehilangan";
import { denganQuery, ROUTES } from "@/lib/routes";
import { filterLaporanKehilanganSchema } from "@/lib/validation/kehilangan";

export const metadata: Metadata = { title: "Laporan Barang Tertinggal" };

export default async function DaftarLaporanKehilangan({ searchParams }: PageProps<"/dashboard/kehilangan">) {
  const params = await searchParams;
  const filter = filterLaporanKehilanganSchema.parse(params);
  const { laporan, total, halaman, jumlahHalaman } = await daftarLaporanKehilangan(
    filter,
    parseHalaman(params.halaman),
  );
  const adaFilter = Boolean(filter.cari || filter.status);

  return (
    <>
      <KepalaHalaman judul="Laporan Barang Tertinggal">
        {total} laporan{adaFilter ? " sesuai filter" : ""}. Cocokkan dengan barang temuan yang masuk, lalu hubungi
        pelapor.
      </KepalaHalaman>
      <FilterKehilangan filter={filter} />
      <div className="space-y-4">
        <TabelKehilangan laporan={laporan} adaFilter={adaFilter} />
        <Paginasi
          halaman={halaman}
          jumlahHalaman={jumlahHalaman}
          href={(n) => denganQuery(ROUTES.kehilangan, { ...filter, halaman: n > 1 ? n : undefined })}
        />
      </div>
    </>
  );
}
