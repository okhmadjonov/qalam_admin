import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import { Card, CardHeader, EmptyState, ErrorState, Skeleton, Tabs } from "@/components/ui";
import { getErrorMessage } from "@/api/errors";
import { CoverThumb } from "@/features/publications/CoverThumb";
import { usePublications } from "@/features/publications/hooks";
import { PublishedBadge } from "@/features/publications/PublishedBadge";
import type { PublicationType } from "@/types/api";
import { PUBLICATION_TYPE_PLURAL } from "@/utils/constants";
import { formatRelative } from "@/utils/format";

import styles from "./Dashboard.module.scss";

const TYPES: PublicationType[] = ["book", "article", "journal"];

export function RecentPublicationsCard({ counts }: { counts?: Record<PublicationType, number> }) {
  const [type, setType] = useState<PublicationType>("book");
  const { data, isLoading, isError, error, refetch } = usePublications({
    type,
    page_size: 6,
    ordering: "-created_at",
  });

  return (
    <Card>
      <CardHeader
        title="Oxirgi qo'shilganlar"
        actions={
          <Tabs
            label="Nashr turi"
            value={type}
            onChange={setType}
            items={TYPES.map((value) => ({ value, label: PUBLICATION_TYPE_PLURAL[value], count: counts?.[value] }))}
          />
        }
        className={styles.recentHeader}
      />

      {isLoading ? (
        <div className={styles.recentSkeleton}>
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} height={44} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState compact message={getErrorMessage(error)} onRetry={() => void refetch()} />
      ) : !data || data.results.length === 0 ? (
        <EmptyState
          compact
          title={`Hali ${PUBLICATION_TYPE_PLURAL[type].toLowerCase()} yo'q`}
          action={<Link to="/publications/new" className={styles.moreLink}>Birinchisini qo'shish →</Link>}
        />
      ) : (
        <ul className={styles.recentList}>
          {data.results.map((item) => (
            <li key={item.id}>
              <Link to={`/publications/${item.id}/edit`} className={styles.recentRow}>
                <CoverThumb cover={item.cover} type={item.type} />
                <span className={styles.recentText}>
                  <span className={styles.recentTitle}>{item.title}</span>
                  <span className={styles.recentSub}>
                    {[item.authors.map((a) => a.full_name).join(", "), item.category?.name]
                      .filter(Boolean)
                      .join(" · ") || "Muallif ko'rsatilmagan"}
                  </span>
                </span>
                <span className={styles.recentMeta}>
                  <PublishedBadge published={item.is_published} />
                  <span>{formatRelative(item.created_at)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Link to={`/publications?type=${type}`} className={styles.footerLink}>
        Hammasini ko'rish <ChevronRight size={16} />
      </Link>
    </Card>
  );
}
