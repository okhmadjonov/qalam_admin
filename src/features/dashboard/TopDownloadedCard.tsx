import { Download } from "lucide-react";
import { Link } from "react-router";

import { Card, CardHeader, EmptyState } from "@/components/ui";
import { CoverThumb } from "@/features/publications/CoverThumb";
import type { DashboardStats } from "@/types/api";
import { PUBLICATION_TYPE_LABELS } from "@/utils/constants";
import { formatNumber } from "@/utils/format";

import styles from "./Dashboard.module.scss";

export function TopDownloadedCard({ items }: { items: DashboardStats["publications"]["top_downloaded"] }) {
  const withDownloads = items.filter((item) => item.downloads_count > 0);

  return (
    <Card>
      <CardHeader title="Eng ko'p yuklab olingan" description="Foydalanuvchilar yuklab olgan nashrlar" />
      {withDownloads.length === 0 ? (
        <EmptyState compact title="Hali yuklab olishlar yo'q" icon={<Download />} />
      ) : (
        <ol className={styles.rankList}>
          {withDownloads.map((item, index) => (
            <li key={item.id}>
              <Link to={`/publications/${item.id}/edit`} className={styles.rankRow}>
                <span className={styles.rankNumber}>{index + 1}</span>
                <CoverThumb type={item.type} size="sm" />
                <span className={styles.rankText}>
                  <span className={styles.rankTitle}>{item.title}</span>
                  <span className={styles.rankSub}>{PUBLICATION_TYPE_LABELS[item.type]}</span>
                </span>
                <span className={styles.rankValue}>
                  <Download size={14} />
                  {formatNumber(item.downloads_count)}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
