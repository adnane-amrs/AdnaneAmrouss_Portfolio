"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { site } from "@/content";
import { useLanguage } from "@/providers/LanguageProvider";
import { useLenis } from "lenis/react";
import { usePageTransition } from "@/providers/PageTransition";
import { navIdFor, ROUTES } from "./routes";
import { useIntroDone } from "./Intro";
import { Briefcase, Grid, Home, Layers, Mail, User } from "@/components/ui/Icons";
import { useHoverGroup } from "@/components/ui/useHoverGroup";
import { ArrowUpRight } from "@/components/ui/Icons";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { LanguageSwitch } from "./LanguageSwitch";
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
// Head start for the menu overlay to begin closing before the page change starts
const CLOSE_MS = 280;
// How long the page must stay still before the small pill grows back into the full bar
const IDLE_MS = 450;
// The bar's right group never gets narrower than the menu button and its spacing (see .barEnd)
const END_MIN = 44;

/**
 * Floating top bar: theme switch and name on the left, the current page in the middle, and
 * a round button on the right that opens the full-screen menu (MenuOverlay). Every menu item is
 * its own page (see routes.ts); changing page plays the site's page transition.
 * While the visitor scrolls down, the bar shrinks into a small pill (page + "···") and it
 * grows back once the scrolling stops.
 */
export function Dock() {
  const { t } = useLanguage();
  const go = usePageTransition();
  const lenis = useLenis();
  const pathname = usePathname();
  const introDone = useIntroDone();
  // The clicked page is marked right away (its pill glides there while the page transition runs)
  const [pending, setPending] = useState<string | null>(null);
  useEffect(() => setPending(null), [pathname]);
  const active = pending ?? navIdFor(pathname);
  const linkHover = useHoverGroup();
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

  // Go to a page; on the page already open, glide back to its top instead
  const scrollToSection = (id: string) => {
    const href = ROUTES[id] ?? "/";
    if (href === pathname) {
      if (lenis) lenis.scrollTo(0, { duration: 1.2 });
      else window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setPending(id);
      go(href);
    }
  };

  // From the overlay: let it start closing, then change page (the transition covers the rest)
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
        {/* Left: theme switch and my local time in Tangier (back to the top) */}
        <div className={styles.barStart}>
          <ThemeToggle />
          <button
            type="button"
            className={styles.barName}
            onClick={() => scrollToSection("top")}
            aria-label={`${site.name} · ${t.hero.location}`}
          >
            <BarClock city={t.hero.location.split(",")[0]} available={t.hero.available} />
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

        {/* Computers: Home and every page as a link, a lime underline on the current one (glides when switching) */}
        <ul className={styles.barLinks} {...linkHover.group}>
          {[{ id: "top", label: t.nav.home }, ...t.nav.links].map((link) => {
            const isActive = link.id === activeId;
            return (
              <li key={link.id} className="hover-item" {...linkHover.item(link.id)}>
                {linkHover.highlight(link.id, styles.barLinkHover)}
                {isActive && <motion.span layoutId="bar-active-page" className={styles.barLinkActive} transition={spring} />}
                <a
                  href={ROUTES[link.id]}
                  className={styles.barLink}
                  data-active={isActive || undefined}
                  aria-current={isActive ? "page" : undefined}
                  onClick={(e) => {
                    // keep new-tab / middle-click; a normal click plays the page transition
                    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    scrollToSection(link.id);
                  }}
                >
                  {link.label}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Right. Computers: language switch and the contact button. Phones, tablets and the small
            scrolling pill: the round menu button (its two lines turn into a cross while open) */}
        <div className={styles.barEnd}>
          <div className={styles.barActions}>
            <LanguageSwitch tone="dark" />
            <TransitionLink href="/contact" className={`btn btn-light ${styles.barTalk}`}>
              {t.nav.talk} <ArrowUpRight />
            </TransitionLink>
          </div>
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

/** Green "online" dot, the city and Morocco's time (HH:MM), updated every 20 seconds */
function BarClock({ city, available }: { city: string; available: string }) {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Casablanca", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 20_000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className={styles.barClock} aria-hidden>
      <span className={styles.barClockDot} />
      {/* Phones and tablets: "Available now" instead of the city and time */}
      <span className={styles.barAvailable}>{available}</span>
      <span className={styles.barClockCity}>{city}</span>
      <span className={styles.barClockSep}>·</span>
      <span className={styles.barClockTime}>{time || "--:--"}</span>
    </span>
  );
}
