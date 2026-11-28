"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./ProjectVisual.module.css";

const INTERVAL_MS = 3800;
const slideEase = [0.76, 0, 0.24, 1] as const;

/**
 * A project's images, sliding from one to the next on a timer (cover first).
 * All images stay mounted so the next one is already loaded when it slides in. The timer only
 * runs while the carousel is on screen and the tab is visible.
 *
 * Elements are <span>s on purpose: the project card's hover effect lifts `.visual > div` children
 * (the mockup layers), which would open a gap above a full-bleed image.
 */
export function CoverCarousel({
  images,
  priority = false,
  sizes,
}: {
  images: string[];
  priority?: boolean;
  sizes: string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const [{ active, prev }, setSlide] = useState({ active: 0, prev: -1 });
  const [running, setRunning] = useState(false);
  const count = images.length;

  // Run only while visible on screen and the tab is in front.
  useEffect(() => {
    const el = ref.current;
    if (!el || count < 2) return;
    let inView = false;
    const update = () => setRunning(inView && document.visibilityState === "visible");
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    }, { threshold: 0.35 });
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [count]);

  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(
      () => setSlide((s) => ({ prev: s.active, active: (s.active + 1) % count })),
      INTERVAL_MS,
    );
    return () => window.clearTimeout(id);
  }, [running, active, count]);

  return (
    <span ref={ref} className={styles.slides}>
      {images.map((src, i) => {
        const isActive = i === active;
        const isLeaving = i === prev;
        // Active slide in place; the one leaving slides out to the left; the rest wait on the right.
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
            transition={animated ? { duration: reduce ? 0.4 : 0.85, ease: slideEase } : { duration: 0 }}
            style={{ zIndex: isActive ? 2 : isLeaving ? 1 : 0 }}
          >
            <Image
              src={src}
              alt=""
              fill
              priority={priority && i === 0}
              sizes={sizes}
              className={styles.slideImage}
            />
          </motion.span>
        );
      })}

      {count > 1 && (
        // Progress bars: the current one fills up over the interval
        <span className={styles.progress}>
          {images.map((src, i) => (
            <span key={src} className={styles.bar}>
              <span
                key={i === active ? `on-${active}` : "off"}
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
