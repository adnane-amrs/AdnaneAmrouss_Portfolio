"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight } from "@/components/ui/Icons";
import styles from "./Cursor.module.css";

// After the finger lifts, how long the dot stays before fading out (touch screens)
const TOUCH_LINGER_MS = 500;

/** What the cursor turns into over an element (mouse only) */
type Mode = "default" | "link" | "view" | "open" | "close" | "text";

/** Elements the cursor reacts to; the closest one under the pointer decides the mode */
const INTERACTIVE = "[data-cursor], a, button, [role='button'], summary, label, input, textarea, select";

function modeFor(el: Element | null): Mode {
  const hit = el?.closest(INTERACTIVE) as HTMLElement | null;
  if (!hit) return "default";
  const wanted = hit.dataset.cursor as Mode | undefined;
  if (wanted) return wanted;
  if (hit.matches("input:not([type=checkbox]):not([type=radio]):not([type=submit]), textarea, select")) return "text";
  return "link";
}

/**
 * A small dot that follows the pointer alongside the normal cursor. It inverts the colours under it
 * (mix-blend-mode: difference), so it reads on light and dark areas alike.
 * - Mouse / trackpad: it trails the cursor and reacts to what is under it:
 *     links and buttons   → a hollow ring
 *     data-cursor="view"  → a big frosted circle with an arrow (project cards: "open this")
 *     data-cursor="open" / "close" → the same circle with + / − (rows that unfold)
 *     text fields         → hidden, so the text caret stays clear
 * - Touch screens: it appears where the finger lands, follows it while scrolling, fades out shortly
 *   after the finger lifts, and every tap sends out a small ring (the finger hides the dot itself).
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = ref.current;
    if (!dot) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    let frame = 0;
    let shown = false;
    let follow = 0.32; // how fast the dot catches up: a soft trail for the mouse, tighter for a finger
    let lingerTimer: number | undefined;
    let mode: Mode = "default";
    let mouseActive = false;
    let scrollFrame = 0;

    const setMode = (next: Mode) => {
      if (next === mode) return;
      mode = next;
      dot.dataset.mode = next;
    };

    const render = () => {
      // Trail slightly behind the pointer; snap when reduced motion is on
      const k = reduce ? 1 : follow;
      pos.x += (target.x - pos.x) * k;
      pos.y += (target.y - pos.y) * k;
      // `translate` (not `transform`), so the press `scale` shrinks the dot in place, not its position
      dot.style.translate = `${pos.x}px ${pos.y}px`;
      frame = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.1 ? requestAnimationFrame(render) : 0;
    };
    const moveTo = (x: number, y: number, jump: boolean) => {
      target.x = x;
      target.y = y;
      if (!shown || jump) {
        // First move (or a new touch): jump straight there instead of flying across the screen
        shown = true;
        pos.x = x;
        pos.y = y;
        dot.style.translate = `${x}px ${y}px`;
        dot.dataset.visible = "true";
      }
      if (!frame) frame = requestAnimationFrame(render);
    };
    const hide = () => {
      shown = false;
      delete dot.dataset.visible;
      delete dot.dataset.pressed;
    };

    /* ---------- Mouse / trackpad ---------- */
    const mouseMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouseActive = true;
      follow = 0.32;
      moveTo(e.clientX, e.clientY, false);
      setMode(modeFor(e.target as Element));
    };
    const mouseDown = (e: PointerEvent) => e.pointerType === "mouse" && (dot.dataset.pressed = "true");
    // A click can change what is under a still mouse (a row opens: + becomes −), so look again once
    // the page has updated
    const recheck = () => setMode(modeFor(document.elementFromPoint(target.x, target.y)));
    const mouseUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      delete dot.dataset.pressed;
      window.setTimeout(recheck, 60);
    };
    // Touch also fires pointerleave after every touch: only the mouse leaving the page hides it now
    const mouseLeave = (e: PointerEvent) => e.pointerType === "mouse" && hide();
    // The page can scroll under a still mouse: check again what is under it
    const onScroll = () => {
      if (!mouseActive || !shown || scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        setMode(modeFor(document.elementFromPoint(target.x, target.y)));
      });
    };

    /* ---------- Touch: touch events keep firing while the page scrolls (pointer events stop) ---------- */
    const ripple = (x: number, y: number) => {
      if (reduce) return;
      const ring = document.createElement("span");
      ring.className = styles.ring;
      ring.style.translate = `${x}px ${y}px`;
      ring.setAttribute("aria-hidden", "true");
      ring.addEventListener("animationend", () => ring.remove());
      document.body.appendChild(ring);
    };
    const touchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      mouseActive = false;
      setMode("default"); // the big shapes are for the mouse only
      window.clearTimeout(lingerTimer);
      follow = 0.45;
      moveTo(t.clientX, t.clientY, true);
      dot.dataset.pressed = "true";
      ripple(t.clientX, t.clientY);
    };
    const touchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) moveTo(t.clientX, t.clientY, false);
    };
    const touchEnd = (e: TouchEvent) => {
      if (e.touches.length) return; // another finger is still down
      delete dot.dataset.pressed;
      window.clearTimeout(lingerTimer);
      lingerTimer = window.setTimeout(hide, TOUCH_LINGER_MS);
    };

    window.addEventListener("pointermove", mouseMove, { passive: true });
    window.addEventListener("pointerdown", mouseDown);
    window.addEventListener("pointerup", mouseUp);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchstart", touchStart, { passive: true });
    window.addEventListener("touchmove", touchMove, { passive: true });
    window.addEventListener("touchend", touchEnd, { passive: true });
    window.addEventListener("touchcancel", touchEnd, { passive: true });
    document.documentElement.addEventListener("pointerleave", mouseLeave);
    window.addEventListener("blur", hide);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(scrollFrame);
      window.clearTimeout(lingerTimer);
      window.removeEventListener("pointermove", mouseMove);
      window.removeEventListener("pointerdown", mouseDown);
      window.removeEventListener("pointerup", mouseUp);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchstart", touchStart);
      window.removeEventListener("touchmove", touchMove);
      window.removeEventListener("touchend", touchEnd);
      window.removeEventListener("touchcancel", touchEnd);
      document.documentElement.removeEventListener("pointerleave", mouseLeave);
      window.removeEventListener("blur", hide);
    };
  }, []);

  return (
    <div ref={ref} className={styles.cursor} data-mode="default" aria-hidden>
      <span className={styles.ball}>
        <span className={`${styles.icon} ${styles.iconView}`}>
          <ArrowUpRight size={28} />
        </span>
        <span className={`${styles.icon} ${styles.iconPlus}`} />
      </span>
    </div>
  );
}
