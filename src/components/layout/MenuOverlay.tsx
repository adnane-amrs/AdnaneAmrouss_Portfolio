"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLenis } from "lenis/react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { site } from "@/content";
import { useLanguage } from "@/providers/LanguageProvider";
import styles from "./MenuOverlay.module.css";

type Item = { id: string; label: string };

const ease = [0.22, 1, 0.36, 1] as const;
const circleEase = [0.76, 0, 0.24, 1] as const;

/**
 * Full-screen menu opened from the top bar's "···" button: a circle grows out of the button to fill
 * the screen (inverted colours, like the intro loader), the numbered sections rise in one by one,
 * and a footer row holds the CV, language and contact links. Esc or the button closes it.
 */
export function MenuOverlay({
  open,
  origin,
  items,
  activeId,
  onNavigate,
  onClose,
}: {
  open: boolean;
  /** Centre of the "···" button, where the circle starts. */
  origin: { x: number; y: number };
  items: Item[];
  activeId: string;
  onNavigate: (id: string) => void;
  onClose: () => void;
}) {
  const { t, locale, toggleLocale } = useLanguage();
  const lenis = useLenis();
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const firstLink = useRef<HTMLButtonElement>(null);

  useEffect(() => setMounted(true), []);

  // While open: no page scrolling, Esc closes, focus moves into the menu
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    lenis?.stop();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const focus = window.setTimeout(() => firstLink.current?.focus({ preventScroll: true }), 350);
    return () => {
      root.style.overflow = prevOverflow;
      lenis?.start();
      document.removeEventListener("keydown", onKey);
      window.clearTimeout(focus);
    };
  }, [open, lenis, onClose]);

  if (!mounted) return null;

  // Radius that reaches the farthest corner from the button
  const radius = Math.hypot(Math.max(origin.x, window.innerWidth - origin.x), Math.max(origin.y, window.innerHeight - origin.y));
  const at = `at ${origin.x}px ${origin.y}px`;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          id="site-menu"
          className={styles.overlay}
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.menu}
          initial={reduce ? { opacity: 0 } : { clipPath: `circle(0px ${at})` }}
          animate={reduce ? { opacity: 1 } : { clipPath: `circle(${radius}px ${at})` }}
          exit={reduce ? { opacity: 0 } : { clipPath: `circle(0px ${at})`, transition: { duration: 0.6, ease: circleEase, delay: 0.12 } }}
          transition={{ duration: reduce ? 0.25 : 0.8, ease: circleEase }}
        >
          <div className={styles.inner}>
            <nav className={styles.list} aria-label={t.nav.menu}>
              {items.map((item, i) => (
                <motion.button
                  key={item.id}
                  ref={i === 0 ? firstLink : undefined}
                  type="button"
                  className={styles.item}
                  aria-current={item.id === activeId ? "true" : undefined}
                  onClick={() => onNavigate(item.id)}
                  initial={{ opacity: 0, y: 46, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -18, filter: "blur(6px)", transition: { duration: 0.25, delay: i * 0.025 } }}
                  transition={{ duration: 0.75, delay: reduce ? 0 : 0.28 + i * 0.065, ease }}
                >
                  <span className={styles.index}>{String(i + 1).padStart(2, "0")}</span>
                  <span className={styles.label}>{item.label}</span>
                  {item.id === activeId && <span className={styles.here} aria-hidden />}
                </motion.button>
              ))}
            </nav>

            <motion.div
              className={styles.footer}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              transition={{ duration: 0.6, delay: reduce ? 0 : 0.7, ease }}
            >
              <span className={styles.copy}>
                © {new Date().getFullYear()} {site.name}. {t.footer.rights}.
              </span>
              <div className={styles.links}>
                <a href={site.cv[locale]} download>
                  {t.nav.cta}
                </a>
                <button type="button" onClick={toggleLocale} aria-label={t.nav.language}>
                  {locale === "en" ? "Français" : "English"}
                </button>
                <a href={site.github} target="_blank" rel="noreferrer">
                  {t.contact.channels.github}
                </a>
                <a href={`mailto:${site.email}`}>{t.contact.channels.email}</a>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
