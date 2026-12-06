import { CommercialSection } from "@/components/public/CommercialSection";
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
  const offers = useApi(() => publicService.offers({ page_size: 3 }), []);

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
    <div className="overflow-hidden" id="inicio">
      <OwnerHeroSection
        isAuthenticated={isAuthenticated}
        demoLoading={demoLoading}
        onTryDemo={() => void tryDemo()}
      />
      <OwnerProblemStepsSection />
      <OwnerLiveOffersSection
        loading={offers.loading}
        offers={offers.data?.items}
        error={offers.error}
      />
      <OwnerValueSplitSection />
      <CommercialSection />
      <OwnerFaqContactSection />
      <OwnerFinalCtaSection
        demoLoading={demoLoading}
        onTryDemo={() => void tryDemo()}
      />
    </div>
  );
}
