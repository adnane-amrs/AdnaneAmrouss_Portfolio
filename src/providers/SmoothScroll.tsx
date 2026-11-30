"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { useEffect } from "react";

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis root options={{ lerp: 0.1, smoothWheel: true }}>
      <StartAtTop />
      {children}
    </ReactLenis>
  );
}

/**
 * On a reload the browser puts the page back where it was scrolled, so once the intro loader
 * lifts, the hero sits half under the top bar. Every load starts at the top instead (the loader
 * hides the jump), unless the link points to a section (#contact...).
 */
function StartAtTop() {
  const lenis = useLenis();

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  }, []);

  useEffect(() => {
    if (!lenis || window.location.hash) return;
    window.scrollTo(0, 0);
    lenis.scrollTo(0, { immediate: true, force: true });
  }, [lenis]);

  return null;
}
