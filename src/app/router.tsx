import { createBrowserRouter } from "react-router";

import { GuestOnly, RequireAuth, RequireRole } from "@/features/auth/guards";
import { AdminLayout } from "@/layouts/AdminLayout";
import { AuthLayout } from "@/layouts/AuthLayout";
import ErrorPage from "@/pages/ErrorPage";
import LoginPage from "@/pages/LoginPage";

import {
  AuthorsPage,
  CategoriesPage,
  DashboardPage,
  DownloadRequestsPage,
  NotFoundPage,
  ProfilePage,
  PublicationFormPage,
  PublicationsPage,
  UsersPage,
} from "./lazyPages";

export const router = createBrowserRouter([
  {
    errorElement: <ErrorPage />,
    children: [
      {
        element: <GuestOnly />,
        children: [
          {
            element: <AuthLayout />,
            children: [{ path: "/login", element: <LoginPage /> }],
          },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              { index: true, element: <DashboardPage /> },
              { path: "publications", element: <PublicationsPage /> },
              { path: "publications/new", element: <PublicationFormPage /> },
              { path: "publications/:id/edit", element: <PublicationFormPage /> },
              { path: "authors", element: <AuthorsPage /> },
              { path: "categories", element: <CategoriesPage /> },
              { path: "profile", element: <ProfilePage /> },
              {
                element: <RequireRole roles={["superadmin"]} />,
                children: [
                  { path: "download-requests", element: <DownloadRequestsPage /> },
                  { path: "users", element: <UsersPage /> },
                ],
              },
              { path: "*", element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
]);
