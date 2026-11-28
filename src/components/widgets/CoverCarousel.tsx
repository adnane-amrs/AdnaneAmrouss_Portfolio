"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./ProjectVisual.module.css";

const INTERVAL_MS = 6500; // time on each image: long enough to read ~25 words
const SCROLL_IDLE_MS = 350; // scrolling must stop this long before carousels play
const ROW_TOLERANCE_PX = 24; // cards whose tops are this close are in the same row
const slideEase = [0.65, 0, 0.35, 1] as const;

/* ---------------------------------------------------------------------------
 * Only the row the visitor is looking at plays, on one shared clock:
 * - Desktop: the two cards of that row change image at the same moment.
 * - Phone (one column): that's a single card.
 * - While the page scrolls, everything pauses; once it stops, the row most in
 *   view (nearest the middle of the screen) plays, resuming where it was.
 * - A visitor can switch a card's image by swiping / dragging it.
 * ------------------------------------------------------------------------- */
type Entry = {
  el: HTMLElement;
  setRunning: (on: boolean) => void; // progress bar running or not
  advance: (dir: 1 | -1) => void; // change image and restart its bar
  restart: () => void; // restart the current image's bar from zero
};

const entries = new Set<Entry>();
let group: Entry[] = []; // the row playing now
let lastGroup: Entry[] = []; // remembered through scroll pauses, so the same row resumes
let remaining = INTERVAL_MS; // time left on the current image of the playing row
let startedAt = 0;
let timer: number | undefined;
let scrolling = false;
let idleTimer: number | undefined;
let listening = false;

const sameGroup = (a: Entry[], b: Entry[]) => a.length === b.length && a.every((e) => b.includes(e));

function visibleRatio(e: Entry) {
  const r = e.el.getBoundingClientRect();
  if (r.height < 1 || r.width < 1) return 0; // hidden (e.g. a closed Skills row)
  const vh = window.innerHeight;
  const visible = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
  return visible / Math.min(r.height, vh);
}

function pickGroup(): Entry[] {
  if (document.visibilityState !== "visible" || scrolling) return [];
  const vh = window.innerHeight;
  const candidates = [...entries].filter((e) => visibleRatio(e) >= 0.6);
  let best: Entry | null = null;
  let bestScore = -Infinity;
  for (const e of candidates) {
    const r = e.el.getBoundingClientRect();
    const offCentre = Math.abs((r.top + r.bottom) / 2 - vh / 2);
    // Most visible first, then nearest the centre; the row that was playing gets a head start so a
    // tiny scroll doesn't hand over to the neighbouring row.
    const score = visibleRatio(e) * 10000 - offCentre + (lastGroup.includes(e) ? 120 : 0);
    if (score > bestScore) {
      bestScore = score;
      best = e;
    }
  }
  if (!best) return [];
  const top = best.el.getBoundingClientRect().top;
  return candidates.filter((e) => Math.abs(e.el.getBoundingClientRect().top - top) < ROW_TOLERANCE_PX);
}

function startClock() {
  group.forEach((e) => e.setRunning(true));
  startedAt = performance.now();
  window.clearTimeout(timer);
  timer = window.setTimeout(tick, remaining);
}

function stopClock() {
  if (timer !== undefined) remaining = Math.max(0, remaining - (performance.now() - startedAt));
  window.clearTimeout(timer);
  timer = undefined;
  group.forEach((e) => e.setRunning(false));
}

function tick() {
  timer = undefined;
  group.forEach((e) => e.advance(1));
  remaining = INTERVAL_MS;
  startClock();
}

/** Restart the playing row's clock (after a manual swipe), so its cards stay in step. */
function restartRow() {
  window.clearTimeout(timer);
  timer = undefined;
  remaining = INTERVAL_MS;
  group.forEach((e) => e.restart());
  startClock();
}

function update() {
  const next = pickGroup();
  if (sameGroup(next, group)) return;
  stopClock();
  group = next;
  if (!group.length) return;
  if (!sameGroup(group, lastGroup)) {
    // A different row: give its current images their full time
    remaining = INTERVAL_MS;
    group.forEach((e) => e.restart());
  }
  lastGroup = group;
  startClock();
}

function onScroll() {
  scrolling = true;
  update();
  window.clearTimeout(idleTimer);
  idleTimer = window.setTimeout(() => {
    scrolling = false;
    update();
  }, SCROLL_IDLE_MS);
}

function listen() {
  if (listening) return;
  listening = true;
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", update);
  document.addEventListener("visibilitychange", update);
}

function unlistenIfEmpty() {
  if (entries.size || !listening) return;
  listening = false;
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("resize", update);
  document.removeEventListener("visibilitychange", update);
}

/**
 * A project's images, sliding from one to the next (cover first), driven by the shared clock above.
 * All images stay mounted so the next one is already loaded when it slides in.
 *
 * Elements are <span>s on purpose: the project card's hover effect lifts `.visual > div` children
 * (the mockup layers), which would open a gap above a full-bleed image.
 */
export function CoverCarousel({
  images,
  imagesLight,
  priority = false,
  sizes,
}: {
  images: string[];
  /** Same slides for the light theme, in the same order; CSS shows the one matching the theme. */
  imagesLight?: string[];
  priority?: boolean;
  sizes: string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const entryRef = useRef<Entry | null>(null);
  const [{ active, prev }, setSlide] = useState({ active: 0, prev: -1 });
  const [cycle, setCycle] = useState(0); // bumps to restart the current progress bar
  const [running, setRunning] = useState(false);
  const count = images.length;

  // Register with the shared clock.
  useEffect(() => {
    const el = ref.current;
    if (!el || count < 2) return;
    const step = (dir: 1 | -1) => {
      setSlide((s) => ({ prev: s.active, active: (s.active + dir + count) % count }));
      setCycle((c) => c + 1);
    };
    const entry: Entry = { el, setRunning, advance: step, restart: () => setCycle((c) => c + 1) };
    entryRef.current = entry;
    entries.add(entry);
    listen();
    const raf = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(raf);
      entries.delete(entry);
      entryRef.current = null;
      if (group.includes(entry)) {
        stopClock();
        group = group.filter((e) => e !== entry);
      }
      lastGroup = lastGroup.filter((e) => e !== entry);
      update();
      unlistenIfEmpty();
    };
  }, [count]);

  // Switch images by touching them: swipe (phone), drag with the mouse, or swipe sideways on a
  // trackpad. A plain tap/click still does what the card normally does (open the project).
  useEffect(() => {
    const el = ref.current;
    if (!el || count < 2) return;
    // The card's link covers the image, so listen on the card and only react inside the image.
    const surface = el.closest<HTMLElement>(".card") ?? el;
    const inImage = (x: number, y: number) => {
      const r = el.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    };
    const manual = (dir: 1 | -1) => {
      const entry = entryRef.current;
      if (!entry) return;
      entry.advance(dir);
      if (group.includes(entry)) restartRow(); // keep the two cards of the row in step
    };

    let start: { x: number; y: number } | null = null;
    let swiped = false;
    const down = (e: PointerEvent) => {
      start = e.isPrimary && inImage(e.clientX, e.clientY) ? { x: e.clientX, y: e.clientY } : null;
      swiped = false;
    };
    const up = (e: PointerEvent) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      start = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        swiped = true;
        manual(dx < 0 ? 1 : -1); // swipe left: next image
      }
    };
    const cancel = () => (start = null);
    // A swipe must not also count as a click on the card
    const click = (e: MouseEvent) => {
      if (!swiped) return;
      swiped = false;
      e.preventDefault();
      e.stopPropagation();
    };
    // Mouse drag: stop the browser from dragging the link itself
    const dragStart = (e: DragEvent) => {
      if (inImage(e.clientX, e.clientY)) e.preventDefault();
    };
    // Trackpad: a sideways two-finger swipe over the image
    let wheelX = 0;
    let wheelLock = 0;
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || !inImage(e.clientX, e.clientY)) return;
      e.preventDefault(); // no browser back/forward gesture
      wheelX += e.deltaX;
      if (Math.abs(wheelX) > 50 && performance.now() > wheelLock) {
        manual(wheelX > 0 ? 1 : -1);
        wheelX = 0;
        wheelLock = performance.now() + 700;
      }
    };

    const prevTouchAction = surface.style.touchAction;
    surface.style.touchAction = "pan-y"; // vertical scrolling stays native; sideways is ours
    surface.addEventListener("pointerdown", down);
    surface.addEventListener("pointerup", up);
    surface.addEventListener("pointercancel", cancel);
    surface.addEventListener("click", click, true);
    surface.addEventListener("dragstart", dragStart);
    surface.addEventListener("wheel", wheel, { passive: false });
    return () => {
      surface.style.touchAction = prevTouchAction;
      surface.removeEventListener("pointerdown", down);
      surface.removeEventListener("pointerup", up);
      surface.removeEventListener("pointercancel", cancel);
      surface.removeEventListener("click", click, true);
      surface.removeEventListener("dragstart", dragStart);
      surface.removeEventListener("wheel", wheel);
    };
  }, [count]);

  return (
    <span ref={ref} className={styles.slides}>
      {images.map((src, i) => {
        const isActive = i === active;
        const isLeaving = i === prev;
        // Active slide in place; the one leaving slides out; the rest wait on the right.
        const target = reduce
          ? { x: "0%", opacity: isActive ? 1 : 0 }
          : { x: isActive ? "0%" : isLeaving ? "-100%" : "100%", opacity: 1 };
        const animated = isActive || isLeaving;
        return (
          <motion.span
            key={src}
            className={styles.slide}
            initial={false}
            animate={target}
            transition={animated ? { duration: reduce ? 0.5 : 1.1, ease: slideEase } : { duration: 0 }}
            style={{ zIndex: isActive ? 2 : isLeaving ? 1 : 0 }}
          >
            <Image
              src={src}
              alt=""
              fill
              priority={priority && i === 0}
              sizes={sizes}
              className={`${styles.slideImage} ${imagesLight?.[i] ? styles.darkThemeOnly : ""}`}
            />
            {imagesLight?.[i] && (
              <Image src={imagesLight[i]} alt="" fill sizes={sizes} className={`${styles.slideImage} ${styles.lightThemeOnly}`} />
            )}
          </motion.span>
        );
      })}

      {count > 1 && (
        // Progress bars: the current one fills over the interval and pauses with the carousel
        <span className={styles.progress}>
          {images.map((src, i) => (
            <span key={src} className={styles.bar}>
              <span
                key={i === active ? `on-${active}-${cycle}` : "off"}
                className={`${styles.fill} ${i < active ? styles.done : ""} ${i === active ? styles.current : ""}`}
                style={{ animationDuration: `${INTERVAL_MS}ms`, animationPlayState: running ? "running" : "paused" }}
              />
            </span>
          ))}
        </span>
      )}
    </span>
  );
}
