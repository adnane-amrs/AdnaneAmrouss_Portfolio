"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useId, useState } from "react";

/**
 * Gliding hover highlight for a list: one soft card slides to the item under the mouse (or the one
 * with keyboard focus) instead of each item lighting up on its own. Mouse only on purpose: on touch
 * screens a tap would leave the highlight stuck.
 *
 *   const hover = useHoverGroup();
 *   <ul {...hover.group}>
 *     {items.map((it) => (
 *       <li key={it.id} className="hover-item" {...hover.item(it.id)}>
 *         {hover.highlight(it.id, styles.highlight)}
 *         ...content
 *       </li>
 *     ))}
 *   </ul>
 *
 * Each item needs the global `hover-item` class (it keeps the highlight behind the content). The
 * highlight's look comes from `.hover-highlight` in globals.css; tune it per list with the CSS
 * variables --hl-inset, --hl-radius, --hl-bg and --hl-shadow, or an extra class.
 */
export function useHoverGroup() {
  const id = useId();
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState<string | null>(null);

  return {
    hovered,
    /** Spread on the list: leaving it hides the highlight */
    group: { onPointerLeave: () => setHovered(null) },
    /** Spread on each item */
    item: (key: string) => ({
      onPointerEnter: (e: React.PointerEvent) => {
        if (e.pointerType === "mouse") setHovered(key);
      },
      onFocus: (e: React.FocusEvent) => {
        if ((e.target as HTMLElement).matches(":focus-visible")) setHovered(key);
      },
      onBlur: () => setHovered((h) => (h === key ? null : h)),
    }),
    /** Render first inside each item: the one highlight element, shared between the items */
    highlight: (key: string, className = "") =>
      hovered === key ? (
        <motion.span
          layoutId={`hover-highlight-${id}`}
          className={`hover-highlight ${className}`}
          transition={reduce ? { duration: 0 } : { type: "spring", bounce: 0.15, duration: 0.45 }}
          aria-hidden
        />
      ) : null,
    /**
     * The same card, fixed behind an item while `show` is true (e.g. an opened row), so it keeps
     * the hovered look after the mouse leaves. It fades in and out; render it before `highlight`.
     */
    pinned: (show: boolean, className = "") => (
      <AnimatePresence initial={false}>
        {show && (
          <motion.span
            key="pinned"
            className={`hover-highlight ${className}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.5, ease: "easeInOut" }}
            aria-hidden
          />
        )}
      </AnimatePresence>
    ),
  };
}
