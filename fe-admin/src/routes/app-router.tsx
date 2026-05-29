import type React from "react";
import { Navigate, createBrowserRouter } from "react-router-dom";
import { LoginPage } from "../pages/login-page";
import { AdminLayout } from "../components/layout/admin-layout";
import { GenericPage } from "../pages/generic-page";
import { DashboardPage } from "../pages/dashboard-page";
import { PosPage } from "../pages/pos-page";
import { PesananPage } from "../pages/pesanan-page";
import { BookingPage } from "../pages/booking-page";
import { GroomingPage } from "../pages/grooming-page";
import { GroomersPage } from "../pages/groomers-page";
import { CustomerPetsPage } from "../pages/customer-pets-page";
import { ProductsPage } from "../pages/products-page";
import { PurchasesPage } from "../pages/purchases-page";
import { SuppliersPage } from "../pages/suppliers-page";
import { PromotionsPage } from "../pages/promotions-page";
import { SettingsPage } from "../pages/settings-page";
import { FinancialReportPage } from "../pages/financial-report-page";
import { RemindersPage } from "../pages/reminders-page";
import { useAuthStore } from "../store/auth-store";

function Protected({ children }: { children: React.ReactElement }) {
  const token = useAuthStore((state) => state.tokens?.accessToken);
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    path: "/",
    element: (
      <Protected>
        <AdminLayout />
      </Protected>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: "dashboard", element: <DashboardPage /> },
      { path: "bookings", element: <BookingPage /> },
      { path: "groomings", element: <GroomingPage /> },
      { path: "groomers", element: <GroomersPage /> },
      { path: "customers", element: <CustomerPetsPage /> },
      { path: "products", element: <ProductsPage /> },
      { path: "suppliers", element: <SuppliersPage /> },
      { path: "purchases", element: <PurchasesPage /> },
      { path: "orders", element: <PosPage /> },
      { path: "pesanan", element: <PesananPage /> },
      {
        path: "memberships",
        element: <GenericPage titleKey="nav.memberships" />,
      },
      { path: "finance", element: <GenericPage titleKey="nav.finance" /> },
      {
        path: "promotions",
        element: <PromotionsPage />,
      },
      { path: "reminders", element: <RemindersPage /> },
      {
        path: "notifications",
        element: <GenericPage titleKey="nav.notifications" />,
      },
      { path: "reports", element: <Navigate to="/reports/finance" replace /> },
      { path: "reports/finance", element: <FinancialReportPage /> },
      { path: "settings", element: <SettingsPage /> },
    ],
  },
]);
