import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import AppLayout from "./views/layout/AppLayout";
import LoginPage from "./views/LoginPage";
import PageLoader from "./components/ui/PageLoader";

const DashboardPage = lazy(() => import("./views/DashboardPage"));
const PatientsPage = lazy(() => import("./views/PatientsPage"));
const DoctorsPage = lazy(() => import("./views/DoctorsPage"));
const AppointmentsPage = lazy(() => import("./views/AppointmentsPage"));
const BillingPage = lazy(() => import("./views/BillingPage"));
const AuditLogsPage = lazy(() => import("./views/AuditLogsPage"));

const ProtectedRoute = ({ children }) => {
  const user = JSON.parse(localStorage.getItem("medix_user") || "null");
  const token = localStorage.getItem("medix_access_token");
  return user && token ? children : <Navigate to="/login" replace />;
};

const RequireRole = ({ children, roles }) => {
  const user = JSON.parse(localStorage.getItem("medix_user") || "null");
  if (!user) return <Navigate to="/login" replace />;
  if (roles?.length && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const suspense = (node) => <Suspense fallback={<PageLoader />}>{node}</Suspense>;

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: suspense(<DashboardPage />) },
      { path: "patients", element: suspense(<PatientsPage />) },
      { path: "doctors", element: suspense(<DoctorsPage />) },
      { path: "appointments", element: suspense(<AppointmentsPage />) },
      { path: "billing", element: suspense(<BillingPage />) },
      {
        path: "audit-logs",
        element: suspense(
          <RequireRole roles={["Admin"]}>
            <AuditLogsPage />
          </RequireRole>
        ),
      },
      // Catch-all: avoid exposing removed/unknown pages via direct URL.
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);
