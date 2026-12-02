import clsx from "clsx";

import { getSafeUrl } from "@/utils/url";

import styles from "./Avatar.module.scss";

interface AvatarProps {
  initials: string;
  src?: string | null;
  size?: number;
  square?: boolean;
  className?: string;
}

export function Avatar({ initials, src, size = 36, square = false, className }: AvatarProps) {
  const safeSrc = getSafeUrl(src);

  return (
    <span
      className={clsx(styles.avatar, square && styles.square, className)}
      style={{ width: size, height: size, fontSize: Math.max(11, Math.round(size * 0.34)) }}
      aria-hidden="true"
    >
      {safeSrc ? <img src={safeSrc} alt="" loading="lazy" /> : initials}
    </span>
  );
}
