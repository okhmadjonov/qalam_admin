import type { User } from "@/types/api";

const LOCALE = "uz-UZ";

const dateFormatter = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "long", year: "numeric" });
const dateTimeFormatter = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
const weekdayFormatter = new Intl.DateTimeFormat(LOCALE, { weekday: "long", day: "numeric", month: "long" });
const numberFormatter = new Intl.NumberFormat(LOCALE);
const relativeFormatter = new Intl.RelativeTimeFormat(LOCALE, { numeric: "auto" });

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function toDate(value: string | Date): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = toDate(value);
  return date ? dateFormatter.format(date) : "—";
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = toDate(value);
  return date ? dateTimeFormatter.format(date) : "—";
}

/** "Chorshanba, 2-dekabr" */
export function formatToday(date = new Date()): string {
  return capitalize(weekdayFormatter.format(date));
}

/** "5 daqiqa oldin", "kecha", "3 kun oldin" */
export function formatRelative(value: string | null | undefined): string {
  if (!value) return "—";
  const date = toDate(value);
  if (!date) return "—";

  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
  const abs = Math.abs(diffSeconds);

  if (abs < 60) return "hozirgina";
  if (abs < 3600) return relativeFormatter.format(Math.round(diffSeconds / 60), "minute");
  if (abs < 86_400) return relativeFormatter.format(Math.round(diffSeconds / 3600), "hour");
  if (abs < 86_400 * 30) return relativeFormatter.format(Math.round(diffSeconds / 86_400), "day");
  return formatDate(value);
}

export function formatNumber(value: number | null | undefined): string {
  return numberFormatter.format(value ?? 0);
}

export function formatFileSize(bytes: number | null | undefined): string {
  if (!bytes) return "—";
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${size.toFixed(unit === 0 ? 0 : 1)} ${units[unit]}`;
}

export function getDisplayName(user: Pick<User, "first_name" | "last_name" | "username">): string {
  const full = `${user.first_name} ${user.last_name}`.trim();
  return full || user.username;
}

export function getInitials(user: Pick<User, "first_name" | "last_name" | "username">): string {
  const first = user.first_name.trim();
  const last = user.last_name.trim();
  if (first || last) {
    return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase() || first.slice(0, 2).toUpperCase();
  }
  return user.username.slice(0, 2).toUpperCase();
}

export function getGreeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 11) return "Xayrli tong";
  if (hour >= 11 && hour < 17) return "Xayrli kun";
  if (hour >= 17 && hour < 22) return "Xayrli kech";
  return "Xayrli tun";
}

export function pluralize(count: number, word: string): string {
  return `${formatNumber(count)} ta ${word}`;
}
