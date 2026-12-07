import { scrollToSection } from "@/lib/utils";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    // Solo desplaza; nunca navega ni modifica el historial (popstate queda intacto).
    if (hash && scrollToSection(hash.replace(/^#/, ""), "smooth")) return;
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, hash]);

  return null;
}
