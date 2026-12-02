import { BookOpen, FolderTree, Plus, UserPen, Users } from "lucide-react";

import { getErrorMessage } from "@/api/errors";
import { ButtonLink, ErrorState, PageHeader } from "@/components/ui";
import { useAuth, useCurrentUser } from "@/features/auth/useAuth";
import { AttentionCard } from "@/features/dashboard/AttentionCard";
import styles from "@/features/dashboard/Dashboard.module.scss";
import { useDashboardStats } from "@/features/dashboard/hooks";
import { RecentPublicationsCard } from "@/features/dashboard/RecentPublicationsCard";
import { StatCard } from "@/features/dashboard/StatCard";
import { TopDownloadedCard } from "@/features/dashboard/TopDownloadedCard";
import { formatNumber, formatToday, getGreeting } from "@/utils/format";

export default function DashboardPage() {
  const user = useCurrentUser();
  const { isSuperadmin } = useAuth();
  const { data: stats, isError, error, refetch } = useDashboardStats();

  const firstName = user.first_name.trim() || user.username;

  return (
    <>
      <PageHeader
        eyebrow={formatToday()}
        title={`${getGreeting()}, ${firstName}`}
        description="Kutubxonaning bugungi holati va bajarilishi kerak bo'lgan ishlar."
        actions={
          <>
            <ButtonLink to="/authors?new=1" variant="secondary" icon={<UserPen />}>
              Yangi muallif
            </ButtonLink>
            <ButtonLink to="/publications/new" icon={<Plus />}>
              Yangi nashr
            </ButtonLink>
          </>
        }
      />

      {isError ? (
        <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
      ) : (
        <div className={styles.grid}>
          <div className={styles.stats}>
            <StatCard
              to="/publications"
              label="Nashrlar"
              value={stats?.publications.total}
              hint={stats ? `${formatNumber(stats.publications.published)} ta saytda` : "…"}
              icon={<BookOpen />}
            />
            <StatCard
              to="/authors"
              label="Mualliflar"
              value={stats?.authors_count}
              hint="barcha mualliflar"
              icon={<UserPen />}
            />
            <StatCard
              to="/categories"
              label="Kategoriyalar"
              value={stats?.categories_count}
              hint="bo'limlar"
              icon={<FolderTree />}
            />
            <StatCard
              to={isSuperadmin ? "/users" : "/"}
              label="Foydalanuvchilar"
              value={stats?.users.total}
              hint={stats ? `+${formatNumber(stats.users.new_last_30_days)} so'nggi 30 kunda` : "…"}
              icon={<Users />}
            />
          </div>

          {stats && (
            <div className={styles.row}>
              <AttentionCard stats={stats} isSuperadmin={isSuperadmin} />
              <TopDownloadedCard items={stats.publications.top_downloaded} />
            </div>
          )}

          <RecentPublicationsCard counts={stats?.publications.by_type} />
        </div>
      )}
    </>
  );
}
