import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PageLoader } from "@/components/ui/PageLoader";
import { Suspense } from "react";
import { Outlet } from "react-router-dom";

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar />
      <main className="flex-1 pb-20 md:pb-0">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <div className="hidden md:block">
        <PublicFooter />
      </div>
      <MobileBottomNav />
    </div>
  );
}
