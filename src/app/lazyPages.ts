import { lazy } from "react";

// Sahifalar alohida bo'laklarga bo'linadi (code splitting): faqat ochilgan sahifa kodi yuklanadi
export const DashboardPage = lazy(() => import("@/pages/DashboardPage"));
export const PublicationsPage = lazy(() => import("@/pages/PublicationsPage"));
export const PublicationFormPage = lazy(() => import("@/pages/PublicationFormPage"));
export const AuthorsPage = lazy(() => import("@/pages/AuthorsPage"));
export const CategoriesPage = lazy(() => import("@/pages/CategoriesPage"));
export const DownloadRequestsPage = lazy(() => import("@/pages/DownloadRequestsPage"));
export const UsersPage = lazy(() => import("@/pages/UsersPage"));
export const ProfilePage = lazy(() => import("@/pages/ProfilePage"));
export const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));
