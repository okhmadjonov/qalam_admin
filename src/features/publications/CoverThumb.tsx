import { BookOpen, FileText, Newspaper } from "lucide-react";

import type { PublicationType } from "@/types/api";
import { getSafeUrl } from "@/utils/url";

import styles from "./CoverThumb.module.scss";

const TYPE_ICONS = {
  book: BookOpen,
  article: FileText,
  journal: Newspaper,
} as const;

interface CoverThumbProps {
  cover?: string | null;
  type: PublicationType;
  size?: "sm" | "md";
}

export function CoverThumb({ cover, type, size = "md" }: CoverThumbProps) {
  const src = getSafeUrl(cover);
  const Icon = TYPE_ICONS[type];

  return (
    <span className={`${styles.thumb} ${styles[size]}`} aria-hidden="true">
      {src ? <img src={src} alt="" loading="lazy" /> : <Icon />}
    </span>
  );
}
