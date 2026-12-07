import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import { LogoIntro } from "@/components/ui/LogoIntro";
import { RouteErrorBoundary } from "@/components/ui/ErrorBoundary";
import { PageLoader } from "@/components/ui/PageLoader";
import { LoginPage } from "@/pages/auth/LoginPage";
import { RegisterPage } from "@/pages/auth/RegisterPage";
import { CustomerLoginPage } from "@/pages/auth/CustomerLoginPage";
import { CustomerRegisterPage } from "@/pages/auth/CustomerRegisterPage";
import { ResetPasswordPage } from "@/pages/auth/ResetPasswordPage";
import { CustomerAccountPage } from "@/pages/account/CustomerAccountPage";
import { CustomerHomePage } from "@/pages/account/CustomerHomePage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { BusinessPage } from "@/pages/public/BusinessPage";
import { ExplorePage } from "@/pages/public/ExplorePage";
import { LandingPage } from "@/pages/public/LandingPage";
import { OwnerLandingPage } from "@/pages/public/OwnerLandingPage";
import { OfferDetailPage } from "@/pages/public/OfferDetailPage";
import { ReservationPage } from "@/pages/public/ReservationPage";
import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

const AboutPage = lazy(() =>
  import("@/pages/public/AboutPage").then((module) => ({ default: module.AboutPage })),
);
const TermsPage = lazy(() =>
  import("@/pages/public/TermsPage").then((module) => ({ default: module.TermsPage })),
);
const PrivacyPage = lazy(() =>
  import("@/pages/public/PrivacyPage").then((module) => ({ default: module.PrivacyPage })),
);

const DashboardPage = lazy(() =>
  import("@/pages/app/DashboardPage").then((module) => ({ default: module.DashboardPage })),
);
const OffersPage = lazy(() =>
  import("@/pages/app/OffersPage").then((module) => ({ default: module.OffersPage })),
);
const ReservationsPage = lazy(() =>
  import("@/pages/app/ReservationsPage").then((module) => ({ default: module.ReservationsPage })),
);
const ValidatePage = lazy(() =>
  import("@/pages/app/ValidatePage").then((module) => ({ default: module.ValidatePage })),
);
const LoyaltyPage = lazy(() =>
  import("@/pages/app/LoyaltyPage").then((module) => ({ default: module.LoyaltyPage })),
);
const BranchesPage = lazy(() =>
  import("@/pages/app/BranchesPage").then((module) => ({ default: module.BranchesPage })),
);
const AdminPage = lazy(() =>
  import("@/pages/app/AdminPage").then((module) => ({ default: module.AdminPage })),
);
const AnalyticsPage = lazy(() =>
  import("@/pages/app/AnalyticsPage").then((module) => ({ default: module.AnalyticsPage })),
);
const NotificationsPage = lazy(() =>
  import("@/pages/app/NotificationsPage").then((module) => ({
    default: module.NotificationsPage,
  })),
);
const SettingsPage = lazy(() =>
  import("@/pages/app/SettingsPage").then((module) => ({ default: module.SettingsPage })),
);

const SuperAdminPage = lazy(() =>
  import("@/pages/superadmin/SuperAdminPage").then((module) => ({
    default: module.SuperAdminPage,
  })),
);
const SuperAdminLoginPage = lazy(() =>
  import("@/pages/superadmin/SuperAdminLoginPage").then((module) => ({
    default: module.SuperAdminLoginPage,
  })),
);

export function App() {
  return (
    <BrowserRouter>
      <LogoIntro />
      <ScrollToTop />
      <RouteErrorBoundary>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/comercios" element={<OwnerLandingPage />} />
              <Route path="/ofertas" element={<ExplorePage />} />
              <Route path="/ofertas/:publicId" element={<OfferDetailPage />} />
              <Route path="/tienda/:slug" element={<BusinessPage />} />
              <Route path="/reserva" element={<ReservationPage />} />
              <Route path="/reserva/:code" element={<ReservationPage />} />
              <Route path="/mi-tienda" element={<CustomerHomePage />} />
              <Route path="/mi-cuenta" element={<CustomerAccountPage />} />
              <Route path="/quienes-somos" element={<AboutPage />} />
              <Route path="/terminos" element={<TermsPage />} />
              <Route path="/privacidad" element={<PrivacyPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            <Route path="/login" element={<LoginPage />} />
            <Route path="/registro" element={<RegisterPage />} />
            <Route path="/cliente/login" element={<CustomerLoginPage />} />
            <Route path="/cliente/registro" element={<CustomerRegisterPage />} />
            <Route path="/recuperar" element={<ResetPasswordPage />} />
            <Route path="/superadmin/login" element={<SuperAdminLoginPage />} />
            <Route path="/superadmin" element={<SuperAdminPage />} />

            <Route
              path="/app"
              element={
                <ProtectedRoute>
                  <AppShell />
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardPage />} />
              <Route path="ofertas" element={<OffersPage />} />
              <Route path="reservas" element={<ReservationsPage />} />
              <Route path="validar" element={<ValidatePage />} />
              <Route path="fidelizacion" element={<LoyaltyPage />} />
              <Route path="sucursales" element={<BranchesPage />} />
              <Route path="admin" element={<AdminPage />} />
              <Route path="analitica" element={<AnalyticsPage />} />
              <Route path="notificaciones" element={<NotificationsPage />} />
              <Route path="ajustes" element={<SettingsPage />} />
            </Route>
          </Routes>
        </Suspense>
      </RouteErrorBoundary>
    </BrowserRouter>
  );
}
