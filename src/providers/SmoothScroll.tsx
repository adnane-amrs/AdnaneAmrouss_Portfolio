"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { ROUTES } from "@/components/layout/routes";

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis root options={{ lerp: 0.1, smoothWheel: true }}>
      <StartAtTop />
      {children}
    </ReactLenis>
  );
}

/**
 * - On a reload the browser puts the page back where it was scrolled, so once the intro loader
 *   lifts, the hero would sit half under the top bar: every load starts at the top instead (the
 *   loader hides the jump), unless the link points to a part of the page (#...).
 * - Each page change starts the new page at its top (the smooth scroller would keep the old spot).
 * - Old one-page links such as /#about open the matching page (/about).
 */
function StartAtTop() {
  const lenis = useLenis();
  const pathname = usePathname();
  const router = useRouter();
  const firstPath = useRef<string | null>(null);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  }, []);

  // Old section links from the one-page version
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (pathname === "/" && id && ROUTES[id] && ROUTES[id] !== "/") router.replace(ROUTES[id]);
  }, [pathname, router]);

  useEffect(() => {
    if (!lenis) return;
    if (firstPath.current === null) {
      firstPath.current = pathname;
      if (window.location.hash) return;
    }
    window.scrollTo(0, 0);
    lenis.scrollTo(0, { immediate: true, force: true });
  }, [lenis, pathname]);

  return null;
}
