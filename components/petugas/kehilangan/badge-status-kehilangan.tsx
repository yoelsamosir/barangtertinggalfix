import { Badge, type WarnaBadge } from "@/components/ui/badge";
import { LOST_REPORT_STATUS_LABEL, type LostReportStatus } from "@/lib/domain";

const WARNA: Record<LostReportStatus, WarnaBadge> = {
  dicari: "aksen",
  ditemukan: "sukses",
  ditutup: "netral",
};

export function BadgeStatusKehilangan({ status }: { status: LostReportStatus }) {
  return <Badge warna={WARNA[status]}>{LOST_REPORT_STATUS_LABEL[status]}</Badge>;
}
