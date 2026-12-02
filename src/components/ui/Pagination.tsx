import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { formatNumber } from "@/utils/format";

import styles from "./Pagination.module.scss";

interface PaginationProps {
  page: number;
  pageSize: number;
  count: number;
  onChange: (page: number) => void;
}

/** 1 … 4 5 [6] 7 8 … 20 ko'rinishidagi sahifa raqamlari */
function getPages(current: number, total: number): Array<number | "gap"> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages: Array<number | "gap"> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("gap");
  for (let p = start; p <= end; p += 1) pages.push(p);
  if (end < total - 1) pages.push("gap");
  pages.push(total);
  return pages;
}

export function Pagination({ page, pageSize, count, onChange }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(count / pageSize));
  if (count === 0) return null;

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, count);

  return (
    <nav className={styles.pagination} aria-label="Sahifalar">
      <p className={styles.summary}>
        {formatNumber(from)}–{formatNumber(to)} / {formatNumber(count)} ta
      </p>
      {totalPages > 1 && (
        <div className={styles.pages}>
          <button
            type="button"
            className={styles.page}
            onClick={() => onChange(page - 1)}
            disabled={page <= 1}
            aria-label="Oldingi sahifa"
          >
            <ChevronLeft size={16} />
          </button>
          {getPages(page, totalPages).map((item, index) =>
            item === "gap" ? (
              <span key={`gap-${index}`} className={styles.gap}>
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                className={clsx(styles.page, item === page && styles.active)}
                onClick={() => onChange(item)}
                aria-current={item === page ? "page" : undefined}
              >
                {item}
              </button>
            ),
          )}
          <button
            type="button"
            className={styles.page}
            onClick={() => onChange(page + 1)}
            disabled={page >= totalPages}
            aria-label="Keyingi sahifa"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </nav>
  );
}
