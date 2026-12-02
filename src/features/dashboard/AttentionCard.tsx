import clsx from "clsx";
import { ChevronDown, EyeOff, Inbox } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link } from "react-router";

import { Card, CardHeader, CountBadge, EmptyState } from "@/components/ui";
import type { DashboardStats } from "@/types/api";
import { formatRelative } from "@/utils/format";

import styles from "./Dashboard.module.scss";

interface AttentionRowProps {
  icon: ReactNode;
  title: string;
  subtitle: string;
  count: number;
  children: ReactNode;
}

function AttentionRow({ icon, title, subtitle, count, children }: AttentionRowProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className={styles.attentionItem}>
      <button
        type="button"
        className={styles.attentionRow}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className={styles.attentionIcon}>{icon}</span>
        <span className={styles.attentionText}>
          <span className={styles.attentionTitle}>{title}</span>
          <span className={styles.attentionSub}>{subtitle}</span>
        </span>
        <CountBadge count={count} tone={count > 0 ? "warning" : "neutral"} />
        <ChevronDown size={18} className={clsx(styles.attentionChevron, open && styles.rotated)} />
      </button>
      {open && <div className={styles.attentionBody}>{children}</div>}
    </div>
  );
}

interface AttentionCardProps {
  stats: DashboardStats;
  isSuperadmin: boolean;
}

export function AttentionCard({ stats, isSuperadmin }: AttentionCardProps) {
  const pending = stats.download_requests.by_status.pending;
  const hidden = stats.publications.hidden;

  return (
    <Card>
      <CardHeader title="E'tibor talab qiladi" description="Ko'rib chiqilishi kerak bo'lgan ishlar" />

      {isSuperadmin && (
        <AttentionRow
          icon={<Inbox size={18} />}
          title="Kutilayotgan so'rovlar"
          subtitle="Yuklab olishga ruxsat kutmoqda"
          count={pending}
        >
          {stats.download_requests.latest_pending.length === 0 ? (
            <EmptyState compact title="Kutilayotgan so'rov yo'q" />
          ) : (
            <ul className={styles.miniList}>
              {stats.download_requests.latest_pending.map((item) => (
                <li key={item.id}>
                  <span className={styles.miniMain}>
                    <strong>{item.user__username}</strong> → {item.publication__title}
                  </span>
                  <span className={styles.miniMeta}>{formatRelative(item.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
          <Link to="/download-requests?status=pending" className={styles.moreLink}>
            Barcha so'rovlarni ko'rish →
          </Link>
        </AttentionRow>
      )}

      <AttentionRow
        icon={<EyeOff size={18} />}
        title="Yashirin nashrlar"
        subtitle="Saytda ko'rinmaydi"
        count={hidden}
      >
        <p className={styles.attentionNote}>
          Bu nashrlar qoralama holatida. Tayyor bo'lsa, ularni saytga chiqaring.
        </p>
        <Link to="/publications?is_published=false" className={styles.moreLink}>
          Yashirin nashrlarni ko'rish →
        </Link>
      </AttentionRow>
    </Card>
  );
}
