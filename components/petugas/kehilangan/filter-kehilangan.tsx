import { ChipFilter } from "@/components/filter/chip-filter";
import { KolomCari } from "@/components/filter/kolom-cari";
import { OPSI_LOST_REPORT_STATUS } from "@/lib/domain";
import { denganQuery, ROUTES } from "@/lib/routes";
import type { FilterLaporanKehilangan } from "@/lib/validation/kehilangan";

/** Cari + status untuk daftar laporan kehilangan. Semua filter disimpan di URL. */
export function FilterKehilangan({ filter }: { filter: FilterLaporanKehilangan }) {
  return (
    <div className="mb-6 space-y-4">
      <KolomCari
        action={ROUTES.kehilangan}
        nilai={filter.cari}
        label="Cari laporan"
        placeholder="Nomor laporan, nama pelapor, nama barang, atau lokasi"
        pertahankan={{ status: filter.status }}
      />
      <ChipFilter
        label="Status laporan"
        opsi={OPSI_LOST_REPORT_STATUS}
        aktif={filter.status}
        href={(status) => denganQuery(ROUTES.kehilangan, { cari: filter.cari, status })}
      />
    </div>
  );
}
