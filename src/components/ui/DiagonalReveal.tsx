"use client";

import { animate, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { useIntroDone } from "@/components/layout/Intro";
import { useEffect, useLayoutEffect, useRef } from "react";

// How dim a word is before its turn (as opacity), and how many words light up at once (share of the sweep)
const DIM = 0.16;
const SPREAD = 0.35;

/**
 * A paragraph whose words light up as it scrolls through the screen, in a diagonal sweep from the
 * top-left to the bottom-right (like a light passing across the block). Driven by the scroll
 * position, so scrolling back dims them again. Text that is already on screen when the page opens
 * sweeps in once on its own (after the intro loader), then follows the scroll. Reduced motion:
 * shown fully lit.
 */
export function DiagonalReveal({
  text,
  className = "",
  as: Tag = "p",
  followScroll = true,
  early = false,
}: {
  text: string;
  className?: string;
  as?: "p" | "li";
  /** false: only the one-time sweep when it appears (for text revealed by a click, e.g. an opened row) */
  followScroll?: boolean;
  /** true: lights up sooner, done while the text is still in the lower part of the screen (for text
      near the end of a page, e.g. the contact card) */
  early?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const keys = useRef<number[]>([]);
  const reduce = useReducedMotion();
  // From when the paragraph's top enters the lower part of the screen until its end passes the middle
  // (early: from when it enters until its end is at 80% of the screen height)
  const { scrollYProgress } = useScroll({ target: ref, offset: early ? ["start 1", "end 0.8"] : ["start 0.88", "end 0.5"] });
  // One-time sweep for text already on screen: the shown state is the smaller of the two
  const entrance = useMotionValue(0);
  const introDone = useIntroDone();
  // Text near the end of a page may never reach the middle of the screen: at the very bottom of the
  // page it counts as fully lit
  const progressNow = () => {
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    const scrolled = !followScroll || atBottom ? 1 : scrollYProgress.get();
    return Math.min(scrolled, entrance.get());
  };

  const paint = (_?: number) => {
    const progress = progressNow();
    const el = ref.current;
    if (!el) return;
    const words = el.querySelectorAll<HTMLElement>("[data-word]");
    words.forEach((word, i) => {
      const lit = reduce ? 1 : Math.min(1, Math.max(0, (progress * (1 + SPREAD) - (keys.current[i] ?? 0)) / SPREAD));
      word.style.opacity = String(DIM + (1 - DIM) * lit);
    });
  };

  // Each word's place along the diagonal: 0 at the top-left corner, 1 at the bottom-right
  const measure = () => {
    const el = ref.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const words = [...el.querySelectorAll<HTMLElement>("[data-word]")];
    const raw = words.map((w) => {
      const r = w.getBoundingClientRect();
      const x = (r.left - box.left) / Math.max(1, box.width);
      const y = (r.top - box.top) / Math.max(1, box.height);
      return x + y * 1.4; // lines weigh a bit more than the position in the line, so it reads downwards
    });
    const max = Math.max(...raw, 0.0001);
    keys.current = raw.map((k) => k / max);
    paint();
  };

  useLayoutEffect(measure);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  useMotionValueEvent(scrollYProgress, "change", paint);
  useMotionValueEvent(entrance, "change", paint);

  // Start the entrance sweep once the page is revealed and the paragraph is on screen
  useEffect(() => {
    const el = ref.current;
    if (!el || !introDone) return;
    if (reduce) {
      entrance.set(1);
      return;
    }
    let started = false;
    let controls: ReturnType<typeof animate> | undefined;
    // While the intro loader is still lifting away, wait for it to clear; otherwise start right away
    const delay = document.querySelector("[data-intro]") ? 1.25 : 0.25;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || started) return;
      started = true;
      controls = animate(entrance, 1, { duration: 1.6, delay, ease: [0.4, 0, 0.2, 1] });
      io.disconnect();
    });
    io.observe(el);
    return () => {
      io.disconnect();
      controls?.stop();
    };
  }, [introDone, reduce, entrance]);

  const words = text.split(/\s+/).filter(Boolean);
  return (
    <Tag ref={ref as React.RefObject<HTMLParagraphElement & HTMLLIElement>} className={className} aria-label={text}>
      {words.map((word, i) => (
        <span key={i} aria-hidden>
          <span data-word style={{ opacity: reduce ? 1 : DIM, transition: "opacity 0.15s linear" }}>
            {word}
          </span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}
