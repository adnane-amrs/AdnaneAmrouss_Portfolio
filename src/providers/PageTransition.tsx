"use client";

import { motion } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { navIdFor, pageNumber, ROUTES } from "@/components/layout/routes";
import { useLanguage } from "@/providers/LanguageProvider";

type Phase = "idle" | "cover" | "reveal";

const TransitionContext = createContext<(href: string) => void>(() => {});

const ease = [0.76, 0, 0.24, 1] as const;
const COVER_S = 0.6;
const REVEAL_S = 0.6;

const ORDER = Object.keys(ROUTES);

/**
 * Directional page change. Pages sit in menu order (Home, About, Work, Experience, Skills, Contact):
 * going to a page further right, a panel sweeps in from the right and leaves to the left; going
 * back, it comes from the left and leaves to the right. The panel uses the accent-card colour
 * (cream on the dark theme, near-black on the light one) so it stands out from the page, with a
 * lime leading edge and the destination's name. Phones and reduced motion: no animation, the
 * page simply changes.
 */
export function PageTransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useLanguage();
  const [phase, setPhase] = useState<Phase>("idle");
  const [dir, setDir] = useState<1 | -1>(1);
  const [label, setLabel] = useState({ number: "", name: "" });
  const target = useRef<string | null>(null);

  const navigate = useCallback(
    (href: string) => {
      const path = href.split(/[?#]/)[0];
      // Phones and reduced motion: straight to the page, no overlay
      if (
        path === pathname ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        window.matchMedia("(max-width: 767px)").matches
      ) {
        router.push(href);
        return;
      }
      if (phase !== "idle") return;

      // Which way: by the pages' places in the menu (a project page counts as Work, one step "inside" it)
      const fromId = navIdFor(pathname);
      const toId = navIdFor(path);
      const from = ORDER.indexOf(fromId);
      const to = ORDER.indexOf(toId);
      setDir(to > from ? 1 : to < from ? -1 : path.startsWith("/projects/") ? 1 : -1);

      const name = toId === "top" ? t.nav.home : (t.nav.links.find((link) => link.id === toId)?.label ?? "");
      setLabel({ number: pageNumber(toId), name });

      router.prefetch(path);
      target.current = href;
      setPhase("cover");
    },
    [pathname, router, phase, t],
  );

  // Covered: change the route underneath
  useEffect(() => {
    if (phase !== "cover") return;
    const total = COVER_S;
    const id = window.setTimeout(() => {
      const href = target.current;
      target.current = null;
      if (href) router.push(href);
    }, total * 1000);
    return () => window.clearTimeout(id);
  }, [phase, router]);

  // Once the destination is rendered under the cover, sweep it away; then back to idle
  useEffect(() => {
    if (phase === "cover" && target.current === null) {
      const id = window.setTimeout(() => setPhase("reveal"), 120);
      return () => window.clearTimeout(id);
    }
  }, [pathname, phase]);

  // Safety net: never leave the page covered if the new page is slow to arrive
  useEffect(() => {
    if (phase !== "cover") return;
    const id = window.setTimeout(() => setPhase("reveal"), 6000);
    return () => window.clearTimeout(id);
  }, [phase]);

  useEffect(() => {
    if (phase !== "reveal") return;
    const total = REVEAL_S;
    const id = window.setTimeout(() => setPhase("idle"), total * 1000 + 50);
    return () => window.clearTimeout(id);
  }, [phase]);

  // Off screen on the side we come from, across the screen, then off on the other side
  const enter = `${dir * 100}%`;
  const leave = `${-dir * 100}%`;
  const x = phase === "reveal" ? leave : "0%";

  return (
    <TransitionContext.Provider value={navigate}>
      {children}
      {phase !== "idle" && (
        <div aria-hidden style={{ position: "fixed", inset: 0, zIndex: 200, pointerEvents: "all", overflow: "hidden" }}>
            <motion.div
              style={{ position: "absolute", inset: 0, background: "var(--cream)" }}
              initial={{ x: enter }}
              animate={{ x }}
              transition={{ duration: phase === "cover" ? COVER_S : REVEAL_S, ease }}
            >
              <span style={{ position: "absolute", top: 0, bottom: 0, width: 6, background: "var(--lime)", [dir === 1 ? "left" : "right"]: 0 }} />
            </motion.div>

          {/* The destination's name, in the middle of the cover */}
          <motion.div
            style={{
              position: "absolute",
              inset: 0,
              display: "grid",
              placeItems: "center",
              color: "var(--cream-ink)",
              pointerEvents: "none",
            }}
            initial={{ opacity: 0, x: dir * 40 }}
            animate={phase === "cover" ? { opacity: 1, x: 0 } : { opacity: 0, x: -dir * 40 }}
            transition={phase === "cover" ? { duration: 0.45, delay: 0.25, ease: [0.22, 1, 0.36, 1] } : { duration: 0.25 }}
          >
            <span style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--cream-muted)" }}>({label.number})</span>
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(48px, 7vw, 88px)",
                  fontWeight: 500,
                  letterSpacing: "-0.04em",
                  lineHeight: 1,
                }}
              >
                {label.name}
              </span>
            </span>
          </motion.div>
        </div>
      )}
    </TransitionContext.Provider>
  );
}

/** Navigate with the directional transition, e.g. `const go = usePageTransition(); go("/contact")`. */
export function usePageTransition() {
  return useContext(TransitionContext);
}
