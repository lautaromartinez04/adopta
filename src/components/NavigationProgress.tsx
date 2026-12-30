"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Barra superior terracota que arranca al instante al hacer clic en cualquier
 * enlace interno, evitando la sensación de "clic fantasma" mientras carga la ruta.
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  // Cuando cambia la ruta, terminamos la barra
  useEffect(() => {
    setLoading(false);
  }, [pathname, searchParams]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = (e.target as HTMLElement | null)?.closest("a");
      if (!target) return;

      const href = target.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("http") || href.startsWith("mailto:") || target.target === "_blank") {
        return;
      }

      const currentUrl = `${window.location.pathname}${window.location.search}`;
      if (href !== currentUrl) {
        setLoading(true);
      }
    }

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, []);

  if (!loading) return null;

  return (
    <div className="fixed left-0 top-0 z-50 h-1 w-full overflow-hidden bg-[#D96B43]/20">
      <div className="h-full w-1/2 animate-[loadingBar_1s_ease-in-out_infinite] rounded-r-full bg-[#D96B43]" />
    </div>
  );
}
