import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppShell } from "@/app/layouts/AppShell";
import { AuthGuard } from "@/features/auth/AuthGuard";
import { AiSearchPage } from "@/pages/ai-search/AiSearchPage";
import { BulkJobsPage } from "@/pages/bulk-jobs/BulkJobsPage";
import { DashboardPage } from "@/pages/dashboard/DashboardPage";
import { LoginPage } from "@/pages/login/LoginPage";
import { PropertyDetailPage } from "@/pages/property-detail/PropertyDetailPage";
import { PropertyIntakePage } from "@/pages/property-intake/PropertyIntakePage";
import { PropertySearchPage } from "@/pages/property-search/PropertySearchPage";
import { ReviewListPage } from "@/pages/review-list/ReviewListPage";
import { SimilarSearchPage } from "@/pages/similar-search/SimilarSearchPage";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/",
    element: (
      <AuthGuard>
        <AppShell />
      </AuthGuard>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: "dashboard", element: <DashboardPage /> },
      { path: "properties", element: <PropertySearchPage /> },
      { path: "properties/similar", element: <SimilarSearchPage /> },
      { path: "properties/ai-search", element: <AiSearchPage /> },
      { path: "properties/:propertyKey", element: <PropertyDetailPage /> },
      { path: "intake", element: <PropertyIntakePage /> },
      { path: "reviews", element: <ReviewListPage /> },
      { path: "jobs", element: <BulkJobsPage /> },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/dashboard" replace />,
  },
]);
