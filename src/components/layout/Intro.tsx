"use client";

import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion } from "framer-motion";
import { useLenis } from "lenis/react";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { site } from "@/content";
import { useLanguage } from "@/providers/LanguageProvider";
import styles from "./Intro.module.css";

/*
 * Intro loader, shown when the site is opened or refreshed, in the page's own colours:
 *   1. count  the corners fill in: © line and settling lines (top left), a short hello (top right),
 *             my fields appearing one by one (bottom left), a bar meter and "Loading 000%" (bottom
 *             right). It holds at 100 until the page has really loaded.
 *   2. exit   the corners fade and the page shows through as the loader's background fades away.
 */
type Phase = "count" | "exit" | "done";

const COUNT_S = 3.2;
const HOLD_MS = 450;
const EXIT_S = 0.8;

const countEase = [0.45, 0.05, 0.35, 1] as const; // even, with a soft start and finish

const LINES = 14;
const BARS = 44;
const PHONE_BARS = 32; // keep in step with `.bars span:nth-child(n + 33)` in Intro.module.css
/** Starting length of each line (fixed pseudo-random, so server and browser agree) */
const LINE_BASE = Array.from({ length: LINES }, (_, i) => 0.3 + ((i * 37) % 61) / 100);

/** True once the intro starts revealing the page, so entrance animations can begin. */
const IntroContext = createContext(true);
export const useIntroDone = () => useContext(IntroContext);

/** Resolves once the headline font is in (an inline script in the root layout marks <html>). */
function fontsReady(): Promise<void> {
  if (document.documentElement.classList.contains("fonts-ready")) return Promise.resolve();
  return new Promise((resolve) => window.addEventListener("fonts-ready", () => resolve(), { once: true }));
}

/** Resolves when the page and its web fonts have finished loading. */
function pageReady() {
  const loaded = new Promise<void>((resolve) => {
    if (document.readyState === "complete") resolve();
    else window.addEventListener("load", () => resolve(), { once: true });
  });
  return Promise.all([loaded, document.fonts?.ready ?? Promise.resolve()]);
}

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const shownAt = (p: number) => (p >= 75 ? 4 : p >= 50 ? 3 : p >= 25 ? 2 : 1);

export function IntroProvider({ children }: { children: React.ReactNode }) {
  const lenis = useLenis();
  const reduce = useReducedMotion();
  const { t } = useLanguage();
  const [phase, setPhase] = useState<Phase>("count");
  const [shown, setShown] = useState(1);

  const progress = useMotionValue(0);
  const linesRef = useRef<HTMLDivElement>(null);
  const barsRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  const fields = t.skills.items.slice(0, 4).map((item) => item.name);
  const year = new Date().getFullYear();

  // Lines, bars and the percentage follow the progress directly (no re-render per frame)
  useMotionValueEvent(progress, "change", (v) => {
    const e = Math.pow(v / 100, 1.4);
    linesRef.current?.childNodes.forEach((node, i) => {
      const jitter = Math.sin(v / 6 + i * 1.7) * 0.12 * (1 - e);
      (node as HTMLElement).style.transform = `scaleX(${clamp01(LINE_BASE[i] + (1 - LINE_BASE[i]) * e + jitter)})`;
    });
    const visibleBars = window.innerWidth <= 640 ? PHONE_BARS : BARS; // phones show a shorter meter
    const front = (v / 100) * (visibleBars + 5);
    barsRef.current?.childNodes.forEach((node, i) => {
      (node as HTMLElement).style.transform = `scaleY(${clamp01((front - i) / 5)})`;
    });
    if (countRef.current) countRef.current.textContent = String(Math.round(v)).padStart(3, "0");
    setShown((s) => Math.max(s, shownAt(v)));
  });

  // Freeze scrolling while the intro covers the page.
  useEffect(() => {
    const root = document.documentElement;
    if (phase === "done") {
      root.style.overflow = "";
      lenis?.start();
    } else {
      root.style.overflow = "hidden";
      lenis?.stop();
    }
  }, [phase, lenis]);

  // Drive the sequence.
  useEffect(() => {
    let cancelled = false;
    const go = (p: Phase) => !cancelled && setPhase(p);
    let counting: ReturnType<typeof animate> | undefined;

    (async () => {
      if (reduce) {
        await pageReady();
        progress.set(100);
        go("exit");
        await wait(500);
        go("done");
        return;
      }
      await fontsReady(); // the text is set in the site fonts, so only start once they're in
      if (cancelled) return;
      counting = animate(progress, 100, { duration: COUNT_S, ease: countEase });
      await Promise.all([counting.finished, pageReady()]); // never reveal a half-loaded page
      await wait(HOLD_MS);
      if (cancelled) return;
      go("exit");
      await wait(EXIT_S * 1000);
      go("done");
    })();
    return () => {
      cancelled = true;
      counting?.stop();
    };
  }, [reduce, progress]);

  const exiting = phase !== "count";

  return (
    <IntroContext.Provider value={exiting}>
      {/* Before the page in the HTML, so it covers the screen from the first byte that arrives */}
      {phase !== "done" && (
        <div className={styles.intro} data-intro data-exiting={exiting || undefined} aria-hidden>
          {/* The loader's background fades once the corners have gone, revealing the page */}
          <motion.div
            className={styles.backdrop}
            initial={false}
            animate={{ opacity: exiting ? 0 : 1 }}
            transition={{ duration: reduce ? 0.45 : 0.6, delay: reduce ? 0 : 0.15, ease: "easeInOut" }}
          />

          <div className={styles.content}>
            <motion.div
              className={styles.corners}
              initial={false}
              animate={{ opacity: exiting ? 0 : 1 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              {/* Top left: © line and lines that settle into an even block */}
              <div className={styles.tl}>
                <p>
                  © {year} {site.name}.
                  <br />
                  {t.loader.rights}
                </p>
                <div ref={linesRef} className={styles.lines}>
                  {LINE_BASE.map((base, i) => (
                    <span key={i} style={{ transform: `scaleX(${base})` }} />
                  ))}
                </div>
              </div>

              {/* Top right: hello */}
              <p className={styles.tr}>{t.loader.hello}</p>

              {/* Bottom left: my fields, wiped in one by one */}
              <ul className={styles.bl}>
                {fields.map((field, i) => (
                  <motion.li
                    key={field}
                    initial={false}
                    animate={{ clipPath: i < shown ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)" }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {field}
                  </motion.li>
                ))}
              </ul>

              {/* Bottom right: bar meter and percentage */}
              <div className={styles.br}>
                <div ref={barsRef} className={styles.bars}>
                  {Array.from({ length: BARS }, (_, i) => (
                    <span key={i} />
                  ))}
                </div>
                <p>
                  {t.loader.loading} <span ref={countRef}>000</span>%
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      )}
      {children}
    </IntroContext.Provider>
  );
}
