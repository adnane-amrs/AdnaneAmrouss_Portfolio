"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { useLenis } from "lenis/react";
import { createContext, useContext, useEffect, useState } from "react";
import { site } from "@/content";
import styles from "./Intro.module.css";

/*
 * Intro loader, shown when the site is opened or refreshed:
 *   1. count  a cream panel: a bar fills from left to right while a large counter runs 0 → 100 %
 *             (fast at first, slowing near the end); it holds at 100 until the page has loaded
 *   2. exit   the panel slides up off the screen, its bottom edge bending into a curve as it goes
 */
type Phase = "count" | "exit" | "done";

const COUNT_S = 2.6;
const HOLD_MS = 350;
const EXIT_S = 1.05;

const countEase = [0.25, 1, 0.5, 1] as const; // fast start, long slow finish
const exitEase = [0.76, 0, 0.24, 1] as const;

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

export function IntroProvider({ children }: { children: React.ReactNode }) {
  const lenis = useLenis();
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("count");

  // One value drives both the bar and the counter.
  const progress = useMotionValue(0);
  const percent = useTransform(progress, (v) => Math.round(v));
  const barScale = useTransform(progress, (v) => v / 100);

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
      await fontsReady(); // the counter is set in the site font, so only start once it's in
      if (cancelled) return;
      counting = animate(progress, 100, { duration: COUNT_S, ease: countEase });
      await Promise.all([counting.finished, pageReady()]); // never reveal a half-loaded page
      await wait(HOLD_MS);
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
        <motion.div
          className={styles.intro}
          data-intro
          aria-hidden
          initial={false}
          animate={reduce ? { opacity: exiting ? 0 : 1 } : { y: exiting ? "-125vh" : "0vh" }}
          transition={reduce ? { duration: 0.45 } : { duration: EXIT_S, ease: exitEase }}
        >
          <div className={styles.content}>
            <span className={styles.brand}>{site.name}</span>

            <div className={styles.track}>
              <motion.span className={styles.bar} style={{ scaleX: barScale }} />
            </div>

            <div className={styles.counter}>
              <motion.span className={styles.number}>{percent}</motion.span>
              <span className={styles.unit}>%</span>
            </div>
          </div>

          {/* Hangs below the panel; bends the bottom edge into a curve while it slides away */}
          <motion.span
            className={styles.curve}
            initial={false}
            animate={{ scaleY: exiting && !reduce ? 1 : 0 }}
            transition={{ duration: EXIT_S * 0.8, ease: "easeOut" }}
          />
        </motion.div>
      )}
      {children}
    </IntroContext.Provider>
  );
}
