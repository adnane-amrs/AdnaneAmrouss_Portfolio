"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLanguage } from "@/providers/LanguageProvider";
import { useScrollTo } from "@/hooks/useScrollTo";
import { useIntroDone } from "./Intro";
import { Briefcase, Close, Grid, Home, Layers, Mail, User } from "@/components/ui/Icons";
import { MenuOverlay } from "./MenuOverlay";
import styles from "./layout.module.css";

const icons: Record<string, React.ReactNode> = {
  top: <Home size={16} />,
  projects: <Grid size={16} />,
  about: <User size={16} />,
  experience: <Briefcase size={16} />,
  skills: <Layers size={16} />,
  contact: <Mail size={16} />,
};

const spring = { type: "spring", bounce: 0.16, duration: 0.5 } as const;
// Time for the menu overlay to close before the page scrolls to the chosen section
const CLOSE_MS = 650;

/**
 * Top bar: the current section in a pill sized to its label, plus a "···" button that opens the
 * full-screen menu (MenuOverlay) and turns into a close button while it is open. The current
 * section follows the scroll position on the home page; elsewhere `current` sets it.
 */
export function Dock({ current }: { current?: string }) {
  const { t } = useLanguage();
  const scrollTo = useScrollTo();
  const pathname = usePathname();
  const introDone = useIntroDone();
  const [active, setActive] = useState(current ?? "top");
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState({ x: 0, y: 0 });
  const moreRef = useRef<HTMLButtonElement>(null);
  const navTimer = useRef<number | undefined>(undefined);

  const items = [{ id: "top", label: t.nav.home }, ...t.nav.links];
  const activeId = items.some((i) => i.id === active) ? active : "top";
  const activeLabel = items.find((i) => i.id === activeId)?.label ?? "";

  // Measure the active label so the pill wraps it exactly (re-measured once web fonts load).
  const measureRef = useRef<HTMLSpanElement>(null);
  const [labelWidth, setLabelWidth] = useState<number | null>(null);
  useLayoutEffect(() => {
    const measure = () => measureRef.current && setLabelWidth(Math.ceil(measureRef.current.offsetWidth));
    measure();
    document.fonts?.ready.then(measure);
  }, [activeLabel]);

  // Follow the section in view.
  useEffect(() => {
    if (pathname !== "/") {
      setActive(current ?? "top");
      return;
    }
    const ids = ["top", ...t.nav.links.map((link) => link.id)];
    const update = () => {
      const line = window.innerHeight * 0.4;
      let next = "top";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) next = id;
      }
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setActive(atBottom ? ids[ids.length - 1] : next);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname, current, t]);

  useEffect(() => () => window.clearTimeout(navTimer.current), []);

  const openMenu = () => {
    const r = moreRef.current?.getBoundingClientRect();
    if (r) setOrigin({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    setOpen(true);
  };
  const closeMenu = useCallback(() => {
    setOpen(false);
    moreRef.current?.focus({ preventScroll: true }); // back to the button that opened it
  }, []);

  const scrollToSection = (id: string) => {
    // The contact page *is* the contact item: scroll up instead of leaving for the home page.
    if (pathname === "/contact" && id === "contact") scrollTo("top");
    else scrollTo(id === "top" ? "home" : id);
  };

  // From the overlay: close it first, then scroll once the page can move again
  const navigate = (id: string) => {
    setOpen(false);
    window.clearTimeout(navTimer.current);
    navTimer.current = window.setTimeout(() => scrollToSection(id), CLOSE_MS);
  };

  return (
    <>
    <motion.nav
      className={styles.dock}
      aria-label="Primary"
      initial={{ y: -70, x: "-50%", opacity: 0 }}
      // Slides down only once the intro loader starts revealing the page
      animate={introDone ? { y: 0, x: "-50%", opacity: 1 } : { y: -70, x: "-50%", opacity: 0 }}
      transition={{ duration: 0.9, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      {items.map((item) => {
        const isActive = item.id === activeId;

        if (isActive) {
          return (
            // A stable key keeps this same element as the active tab moves, so its width
            // can animate from the previous label to the new one instead of jumping.
            <button
              key="active"
              type="button"
              className={`${styles.dockItem} ${styles.dockActive}`}
              onClick={() => scrollToSection(item.id)}
              aria-label={item.label}
              aria-current="true"
            >
              <motion.span layoutId="dock-active" className={styles.dockPill} transition={spring} />
              <span className={styles.dockIcon}>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={item.id}
                    className={styles.dockIconInner}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {icons[item.id]}
                  </motion.span>
                </AnimatePresence>
              </span>
              {/* Pill hugs the label: its width springs to the measured text width */}
              <motion.span
                className={styles.dockLabel}
                initial={false}
                animate={{ width: labelWidth ?? "auto" }}
                transition={spring}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={item.label}
                    initial={{ y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -12, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {item.label}
                  </motion.span>
                </AnimatePresence>
              </motion.span>
              <span ref={measureRef} className={styles.dockMeasure} aria-hidden>
                {item.label}
              </span>
            </button>
          );
        }

        return null; // the other sections live in the menu overlay
      })}

      {/* "···" opens the full-screen menu; it turns into a close button while the menu is open */}
      <button
        ref={moreRef}
        type="button"
        className={`${styles.dockItem} ${styles.dockMore}`}
        onClick={() => (open ? closeMenu() : openMenu())}
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label={open ? t.nav.close : t.nav.menu}
      >
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span
              key="close"
              className={styles.dockMoreIcon}
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <Close size={16} />
            </motion.span>
          ) : (
            <motion.span
              key="dots"
              className={styles.dockMoreIcon}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <span />
              <span />
              <span />
            </motion.span>
          )}
        </AnimatePresence>
      </button>
    </motion.nav>

    <MenuOverlay open={open} origin={origin} items={items} activeId={activeId} onNavigate={navigate} onClose={closeMenu} />
    </>
  );
}
