import { MobileHome } from "@/components/public/MobileHome";
import { BenefitsSection } from "@/components/public/landing/BenefitsSection";
import { CategoriesSection } from "@/components/public/landing/CategoriesSection";
import { FaqSection } from "@/components/public/landing/FaqSection";
import { HeroSection } from "@/components/public/landing/HeroSection";
import { HowItWorksSection } from "@/components/public/landing/HowItWorksSection";
import { LiveOffersSection } from "@/components/public/landing/LiveOffersSection";
import { OwnerCtaSection } from "@/components/public/landing/OwnerCtaSection";
import { useApi, useDocumentTitle } from "@/hooks/useApi";
import { publicService } from "@/services/public.service";

export function LandingPage() {
  useDocumentTitle("Ofertas flash de comercios locales · baaUx");
  const live = useApi(() => publicService.offers({ page_size: 3 }), []);

  return (
    <>
      <div className="md:hidden">
        <MobileHome />
      </div>
      <div className="hidden overflow-hidden md:block" id="inicio">
        <HeroSection />
        <CategoriesSection />
        <LiveOffersSection loading={live.loading} offers={live.data?.items} />
        <HowItWorksSection />
        <BenefitsSection />
        <FaqSection />
        <OwnerCtaSection />
      </div>
    </>
  );
}
