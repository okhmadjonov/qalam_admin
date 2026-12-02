// Backend (Django REST Framework) javoblarining tiplari

export type Role = "superadmin" | "operator" | "user";

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  role: Role;
  date_joined: string;
}

export interface AdminUser extends User {
  is_active: boolean;
  last_login: string | null;
}

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// ---------- Auth ----------

export interface LoginPayload {
  username: string;
  password: string;
}

export interface LoginResponse {
  access: string;
  user: User;
}

export interface ChangePasswordPayload {
  old_password: string;
  new_password: string;
}

// ---------- Kutubxona ----------

export type PublicationType = "book" | "article" | "journal";
export type Language = "uz" | "ru" | "en" | "other";

export interface AuthorShort {
  id: number;
  full_name: string;
}

export interface Author extends AuthorShort {
  bio: string;
  photo: string | null;
  publications_count?: number;
  created_at: string;
}

export interface CategoryShort {
  id: number;
  name: string;
}

export interface Category extends CategoryShort {
  description: string;
  publications_count?: number;
}

export interface PublicationListItem {
  id: number;
  type: PublicationType;
  type_display: string;
  title: string;
  cover: string | null;
  authors: AuthorShort[];
  category: CategoryShort | null;
  language: Language;
  published_year: number | null;
  file_format: string;
  file_size: number;
  views_count: number;
  downloads_count: number;
  is_published: boolean;
  created_at: string;
}

export type DownloadStatus = "login_required" | "staff" | "none" | "pending" | "approved" | "rejected";

export interface PublicationDetail extends PublicationListItem {
  description: string;
  publisher: string;
  pages: number | null;
  updated_at: string;
  download_status: DownloadStatus;
}

export interface PublicationPayload {
  type: PublicationType;
  title: string;
  description: string;
  authors: number[];
  category: number | null;
  language: Language;
  publisher: string;
  published_year: number | null;
  pages: number | null;
  is_published: boolean;
  cover?: File | null;
  file?: File | null;
}

export interface AuthorPayload {
  full_name: string;
  bio: string;
  photo?: File | null;
}

export interface CategoryPayload {
  name: string;
  description: string;
}

// ---------- So'rovlar ----------

export type RequestStatus = "pending" | "approved" | "rejected";

export interface DownloadRequest {
  id: number;
  user: Pick<User, "id" | "username" | "email" | "first_name" | "last_name">;
  publication: number;
  publication_title: string;
  status: RequestStatus;
  status_display: string;
  message: string;
  admin_comment: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
}

// ---------- Userlar ----------

export interface AdminUserPayload {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  role: Role;
  is_active: boolean;
  password?: string;
}

// ---------- Dashboard ----------

export interface DashboardStats {
  users: {
    total: number;
    new_last_30_days: number;
    by_role: Record<Role, number>;
  };
  publications: {
    total: number;
    published: number;
    hidden: number;
    total_views: number;
    total_downloads: number;
    by_type: Record<PublicationType, number>;
    top_downloaded: Array<{
      id: number;
      title: string;
      type: PublicationType;
      downloads_count: number;
      views_count: number;
    }>;
  };
  authors_count: number;
  categories_count: number;
  download_requests: {
    by_status: Record<RequestStatus, number>;
    last_7_days: Array<{ date: string; count: number }>;
    latest_pending: Array<{
      id: number;
      user__username: string;
      publication__id: number;
      publication__title: string;
      created_at: string;
    }>;
  };
}

// ---------- Ro'yxat parametrlari ----------

export type QueryParams = Record<string, string | number | boolean | null | undefined>;
