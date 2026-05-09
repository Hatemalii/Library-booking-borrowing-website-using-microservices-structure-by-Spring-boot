import { createBrowserRouter, Navigate } from "react-router";
import { AuthPage } from "./pages/AuthPage";
import { DashboardPage } from "./pages/DashboardPage";
import { CatalogPage } from "./pages/CatalogPage";
import { FinesPage } from "./pages/FinesPage";
import { AdminPage } from "./pages/AdminPage";
import { CatalogManagementPage } from "./pages/CatalogManagementPage";
import { UserManagementPage } from "./pages/UserManagementPage";
import { Layout } from "./components/Layout";
import { useApp } from "./context/AppContext";

function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const { currentUser } = useApp();
  if (!currentUser) return <Navigate to="/" replace />;
  return <Layout>{children}</Layout>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { currentUser } = useApp();
  if (currentUser) {
    if (currentUser.role === "ADMIN") {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <PublicRoute>
        <AuthPage />
      </PublicRoute>
    ),
  },
  {
    path: "/dashboard",
    element: (
      <ProtectedLayout>
        <DashboardPage />
      </ProtectedLayout>
    ),
  },
  {
    path: "/catalog",
    element: (
      <ProtectedLayout>
        <CatalogPage />
      </ProtectedLayout>
    ),
  },
  {
    path: "/fines",
    element: (
      <ProtectedLayout>
        <FinesPage />
      </ProtectedLayout>
    ),
  },
  {
    path: "/admin",
    element: (
      <ProtectedLayout>
        <AdminPage />
      </ProtectedLayout>
    ),
  },
  {
    path: "/admin/catalog",
    element: (
      <ProtectedLayout>
        <CatalogManagementPage />
      </ProtectedLayout>
    ),
  },
  {
    path: "/admin/users",
    element: (
      <ProtectedLayout>
        <UserManagementPage />
      </ProtectedLayout>
    ),
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);
