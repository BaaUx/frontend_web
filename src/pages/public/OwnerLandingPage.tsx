import { CommercialSection } from "@/components/public/CommercialSection";
import { MobileOwnerHome } from "@/components/public/MobileOwnerHome";
import { OwnerFaqContactSection } from "@/components/public/landing/OwnerFaqContactSection";
import { OwnerFinalCtaSection } from "@/components/public/landing/OwnerFinalCtaSection";
import { OwnerHeroSection } from "@/components/public/landing/OwnerHeroSection";
import { OwnerLiveOffersSection } from "@/components/public/landing/OwnerLiveOffersSection";
import { OwnerProblemStepsSection } from "@/components/public/landing/OwnerProblemStepsSection";
import { OwnerValueSplitSection } from "@/components/public/landing/OwnerValueSplitSection";
import { useAuth } from "@/context/AuthContext";
import { useApi, useDocumentTitle } from "@/hooks/useApi";
import { errorMessage } from "@/lib/utils";
import { publicService } from "@/services/public.service";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export function OwnerLandingPage() {
  useDocumentTitle("baaUx para comercios · publica ofertas flash");
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const [demoLoading, setDemoLoading] = useState(false);
  // Una sola consulta: móvil muestra 4 ofertas y escritorio las primeras 3.
  const offers = useApi(() => publicService.offers({ page_size: 4 }), []);

  const tryDemo = async () => {
    if (isAuthenticated) {
      navigate("/app");
      return;
    }
    setDemoLoading(true);
    try {
      await login({ email: "demo@baaux.app", password: "demo1234" });
      toast.success("Sesión demo iniciada");
      navigate("/app");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="overflow-x-clip">
      <div className="md:hidden">
        <MobileOwnerHome
          demoLoading={demoLoading}
          onTryDemo={() => void tryDemo()}
          offersLoading={offers.loading}
          offers={offers.data?.items}
          offersError={offers.error}
        />
      </div>

      <div className="hidden md:block" id="inicio">
        <OwnerHeroSection
          isAuthenticated={isAuthenticated}
          demoLoading={demoLoading}
          onTryDemo={() => void tryDemo()}
        />
        <OwnerProblemStepsSection />
        <OwnerLiveOffersSection
          loading={offers.loading}
          offers={offers.data?.items.slice(0, 3)}
          error={offers.error}
        />
        <OwnerValueSplitSection />
        <div id="planes">
          <CommercialSection />
        </div>
        <OwnerFaqContactSection />
        <OwnerFinalCtaSection
          demoLoading={demoLoading}
          onTryDemo={() => void tryDemo()}
        />
      </div>
    </div>
  );
}
