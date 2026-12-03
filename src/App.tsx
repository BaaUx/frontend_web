import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import { LogoIntro } from "@/components/ui/LogoIntro";
import { LoginPage } from "@/pages/auth/LoginPage";
import { RegisterPage } from "@/pages/auth/RegisterPage";
import { CustomerLoginPage } from "@/pages/auth/CustomerLoginPage";
import { CustomerRegisterPage } from "@/pages/auth/CustomerRegisterPage";
import { ResetPasswordPage } from "@/pages/auth/ResetPasswordPage";
import { SuperAdminPage } from "@/pages/superadmin/SuperAdminPage";
import { SuperAdminLoginPage } from "@/pages/superadmin/SuperAdminLoginPage";
import { BranchesPage } from "@/pages/app/BranchesPage";
import { CustomerAccountPage } from "@/pages/account/CustomerAccountPage";
import { CustomerHomePage } from "@/pages/account/CustomerHomePage";
import { AnalyticsPage } from "@/pages/app/AnalyticsPage";
import { DashboardPage } from "@/pages/app/DashboardPage";
import { OffersPage } from "@/pages/app/OffersPage";
import { ReservationsPage } from "@/pages/app/ReservationsPage";
import { SettingsPage } from "@/pages/app/SettingsPage";
import { LoyaltyPage } from "@/pages/app/LoyaltyPage";
import { AdminPage } from "@/pages/app/AdminPage";
import { ValidatePage } from "@/pages/app/ValidatePage";
import { NotificationsPage } from "@/pages/app/NotificationsPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { BusinessPage } from "@/pages/public/BusinessPage";
import { AboutPage } from "@/pages/public/AboutPage";
import { ExplorePage } from "@/pages/public/ExplorePage";
import { LandingPage } from "@/pages/public/LandingPage";
import { OwnerLandingPage } from "@/pages/public/OwnerLandingPage";
import { OfferDetailPage } from "@/pages/public/OfferDetailPage";
import { ReservationPage } from "@/pages/public/ReservationPage";
import { BrowserRouter, Route, Routes } from "react-router-dom";

export function App() {
  return (
    <BrowserRouter>
      <LogoIntro />
      <ScrollToTop />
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
    </BrowserRouter>
  );
}
