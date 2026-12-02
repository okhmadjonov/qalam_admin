import type { Language, PublicationType, RequestStatus, Role } from "@/types/api";

export const APP_NAME = "Qalamhaqi";

export const STAFF_ROLES: readonly Role[] = ["superadmin", "operator"];

export const ROLE_LABELS: Record<Role, string> = {
  superadmin: "Super admin",
  operator: "Operator",
  user: "Foydalanuvchi",
};

export const PUBLICATION_TYPE_LABELS: Record<PublicationType, string> = {
  book: "Kitob",
  article: "Maqola",
  journal: "Jurnal",
};

export const PUBLICATION_TYPE_PLURAL: Record<PublicationType, string> = {
  book: "Kitoblar",
  article: "Maqolalar",
  journal: "Jurnallar",
};

export const LANGUAGE_LABELS: Record<Language, string> = {
  uz: "O'zbek",
  ru: "Rus",
  en: "Ingliz",
  other: "Boshqa",
};

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  pending: "Kutilmoqda",
  approved: "Tasdiqlangan",
  rejected: "Rad etilgan",
};

export const DEFAULT_PAGE_SIZE = 12;

export const MAX_UPLOAD_MB = Number(import.meta.env.VITE_MAX_UPLOAD_MB) || 50;
export const MAX_IMAGE_MB = 5;

export const DOCUMENT_EXTENSIONS = ["pdf", "doc", "docx"] as const;
export const IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp"] as const;

export const SITE_URL = import.meta.env.VITE_SITE_URL;
