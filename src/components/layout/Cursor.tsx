"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Cursor.module.css";

/**
 * A small dot that follows the mouse alongside the normal cursor. It inverts the colours under it
 * (mix-blend-mode: difference), so it reads on light and dark areas alike. It stays small over links
 * on purpose. Only on devices with a mouse or trackpad; never on touch screens.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setEnabled(fine.matches);
    sync();
    fine.addEventListener("change", sync);
    return () => fine.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const dot = ref.current;
    if (!enabled || !dot) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    let frame = 0;
    let shown = false;

    const render = () => {
      // Trail slightly behind the pointer; snap when reduced motion is on
      const k = reduce ? 1 : 0.32;
      pos.x += (target.x - pos.x) * k;
      pos.y += (target.y - pos.y) * k;
      // `translate` (not `transform`), so the press `scale` shrinks the dot in place, not its position
      dot.style.translate = `${pos.x}px ${pos.y}px`;
      frame = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.1 ? requestAnimationFrame(render) : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = e.clientX;
      target.y = e.clientY;
      if (!shown) {
        // First move: jump straight to the pointer instead of flying in from the corner
        shown = true;
        pos.x = target.x;
        pos.y = target.y;
        dot.dataset.visible = "true";
      }
      if (!frame) frame = requestAnimationFrame(render);
    };
    const hide = () => {
      shown = false;
      delete dot.dataset.visible;
    };
    const press = () => (dot.dataset.pressed = "true");
    const release = () => delete dot.dataset.pressed;

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
    };
  }, [enabled]);

  if (!enabled) return null;
  return <div ref={ref} className={styles.dot} aria-hidden />;
}
