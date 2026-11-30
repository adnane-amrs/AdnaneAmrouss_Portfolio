"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { site } from "@/content";
import { useLanguage } from "@/providers/LanguageProvider";
import { useScrollTo } from "@/hooks/useScrollTo";
import { useIntroDone } from "./Intro";
import { Briefcase, Grid, Home, Layers, Mail, User } from "@/components/ui/Icons";
import { MenuOverlay } from "./MenuOverlay";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./layout.module.css";

const icons: Record<string, React.ReactNode> = {
  top: <Home size={15} />,
  projects: <Grid size={15} />,
  about: <User size={15} />,
  experience: <Briefcase size={15} />,
  skills: <Layers size={15} />,
  contact: <Mail size={15} />,
};

const spring = { type: "spring", bounce: 0.16, duration: 0.5 } as const;
// Time for the menu overlay to close before the page scrolls to the chosen section
const CLOSE_MS = 650;
// How long the page must stay still before the small pill grows back into the full bar
const IDLE_MS = 450;
// The bar's right group never gets narrower than the menu button and its spacing (see .barEnd)
const END_MIN = 44;

/**
 * Floating top bar: theme switch and name on the left, the current section in the middle, and
 * a round button on the right that opens the full-screen menu (MenuOverlay). The
 * current section follows the scroll position on the home page; elsewhere `current` sets it.
 * While the visitor scrolls down, the bar shrinks into a small pill (section + "···") and it
 * grows back once the scrolling stops.
 */
export function Dock({ current }: { current?: string }) {
  const { t } = useLanguage();
  const scrollTo = useScrollTo();
  const pathname = usePathname();
  const introDone = useIntroDone();
  const [active, setActive] = useState(current ?? "top");
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState({ x: 0, y: 0 });
  const [scrolling, setScrolling] = useState(false);
  const reduce = useReducedMotion();
  const menuButton = useRef<HTMLButtonElement>(null);
  const navTimer = useRef<number | undefined>(undefined);
  const navRef = useRef<HTMLElement>(null);
  const sizerRef = useRef<HTMLSpanElement>(null);
  const sectionRef = useRef<HTMLButtonElement>(null);
  const slotRef = useRef<HTMLSpanElement>(null);
  const [fullWidth, setFullWidth] = useState<number | null>(null);
  const [fixedWidth, setFixedWidth] = useState(0); // everything in the small pill except the label

  const items = [{ id: "top", label: t.nav.home }, ...t.nav.links];
  const activeId = items.some((i) => i.id === active) ? active : "top";
  const activeLabel = items.find((i) => i.id === activeId)?.label ?? "";

  // Measure the current section's label so its slot animates to the exact width (after fonts load too).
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

  // Shrink while scrolling down; grow back once the page has been still for IDLE_MS.
  useEffect(() => {
    let lastY = window.scrollY;
    let idle: number | undefined;
    const onScroll = () => {
      const y = window.scrollY;
      if (y - lastY > 2 && y > 60) setScrolling(true);
      lastY = y;
      window.clearTimeout(idle);
      idle = window.setTimeout(() => setScrolling(false), IDLE_MS);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(idle);
    };
  }, []);

  // The two widths the bar moves between: the full bar (from the CSS width rule, measured on an
  // invisible copy) and the small pill (padding + section pill + menu button).
  useLayoutEffect(() => {
    const measure = () => {
      if (sizerRef.current) setFullWidth(sizerRef.current.offsetWidth);
      const nav = navRef.current;
      const section = sectionRef.current;
      const slot = slotRef.current;
      if (nav && section && slot) {
        const style = getComputedStyle(nav);
        const padding = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
        setFixedWidth(padding + section.offsetWidth - slot.offsetWidth + END_MIN);
      }
    };
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const compact = scrolling && !open; // the open menu always shows the full bar
  const compactWidth = labelWidth != null && fixedWidth ? fixedWidth + labelWidth : null;
  const barWidth = compact && compactWidth ? compactWidth : fullWidth;
  const sized = barWidth != null ? { width: barWidth } : {};

  const openMenu = () => {
    const r = menuButton.current?.getBoundingClientRect();
    if (r) setOrigin({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    setOpen(true);
  };
  const closeMenu = useCallback(() => {
    setOpen(false);
    menuButton.current?.focus({ preventScroll: true }); // back to the button that opened it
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
      <span ref={sizerRef} className={styles.barSizer} aria-hidden />
      <motion.nav
        ref={navRef}
        className={styles.bar}
        data-compact={compact || undefined}
        aria-label="Primary"
        initial={{ y: -70, x: "-50%", opacity: 0 }}
        // Slides down only once the intro loader starts revealing the page
        animate={introDone ? { y: 0, x: "-50%", opacity: 1, ...sized } : { y: -70, x: "-50%", opacity: 0, ...sized }}
        transition={{
          default: { duration: 0.9, delay: 0.55, ease: [0.22, 1, 0.36, 1] },
          width: reduce ? { duration: 0 } : { type: "spring", bounce: 0.18, duration: 0.6 },
        }}
      >
        {/* Left: theme switch and name (back to the top) */}
        <div className={styles.barStart}>
          <ThemeToggle />
          <button type="button" className={styles.barName} onClick={() => scrollToSection("top")}>
            {site.name}
          </button>
        </div>

        {/* Middle: the section in view */}
        <button
          ref={sectionRef}
          type="button"
          className={styles.barSection}
          onClick={() => scrollToSection(activeId)}
          aria-label={activeLabel}
          aria-current="true"
        >
          <span className={styles.barSectionIcon}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={activeId}
                className={styles.barSectionIconInner}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                {icons[activeId]}
              </motion.span>
            </AnimatePresence>
          </span>
          {/* The slot springs to the measured label width as the section changes */}
          <motion.span
            ref={slotRef}
            className={styles.barSectionLabel}
            initial={false}
            animate={{ width: labelWidth ?? "auto" }}
            transition={spring}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={activeLabel}
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -12, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                {activeLabel}
              </motion.span>
            </AnimatePresence>
          </motion.span>
          <span ref={measureRef} className={styles.barMeasure} aria-hidden>
            {activeLabel}
          </span>
        </button>

        {/* Right: the round menu button; its two lines turn into a cross while open */}
        <div className={styles.barEnd}>
          <button
            ref={menuButton}
            type="button"
            className={styles.barMenuButton}
            onClick={() => (open ? closeMenu() : openMenu())}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? t.nav.close : t.nav.menu}
          >
            <AnimatePresence initial={false}>
              {compact ? (
                <motion.span
                  key="dots"
                  className={styles.barMenuIcon}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  aria-hidden
                >
                  <span className={styles.dots}>
                    <span />
                    <span />
                    <span />
                  </span>
                </motion.span>
              ) : (
                <motion.span
                  key="burger"
                  className={styles.barMenuIcon}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  aria-hidden
                >
                  <span className={styles.burger} data-open={open || undefined}>
                    <span />
                    <span />
                  </span>
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </motion.nav>

      <MenuOverlay open={open} origin={origin} items={items} activeId={activeId} onNavigate={navigate} onClose={closeMenu} />
    </>
  );
}
