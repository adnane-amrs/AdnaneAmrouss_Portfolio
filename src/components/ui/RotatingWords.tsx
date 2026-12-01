"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * A phrase that changes every few seconds. The words of the outgoing phrase drift up, blur and
 * fade one after another while the next phrase's words rise in the same way. Every phrase is also
 * laid out invisibly in the same spot, so the block always takes the height of the longest one and
 * nothing below it jumps. Starts once `play` is true; reduced motion shows the first phrase only.
 * The visible words are hidden from screen readers: pass the full sentence on the heading instead.
 */
export function RotatingWords({
  phrases,
  play = true,
  delay = 0,
  interval = 3200,
  className = "",
}: {
  phrases: string[];
  play?: boolean;
  /** seconds before the first phrase appears */
  delay?: number;
  /** milliseconds each phrase stays on screen */
  interval?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(false);

  // First appearance after the delay, then one phrase after another (paused while the tab is hidden)
  useEffect(() => {
    if (!play) return;
    if (reduce) {
      setShown(true);
      return;
    }
    let timer: number | undefined;
    const start = window.setTimeout(() => {
      setShown(true);
      timer = window.setInterval(() => {
        if (!document.hidden) setIndex((i) => (i + 1) % phrases.length);
      }, interval);
    }, delay * 1000);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(timer);
    };
  }, [play, reduce, delay, interval, phrases.length]);

  // A language switch brings a new list: start again from its first phrase
  useEffect(() => setIndex(0), [phrases]);

  const words = (phrases[index] ?? "").split(" ");

  return (
    <span className={className} style={{ display: "grid" }} aria-hidden>
      {/* Invisible copies: reserve the size of the longest phrase */}
      {phrases.map((phrase) => (
        <span key={phrase} style={{ gridArea: "1 / 1", visibility: "hidden" }}>
          {phrase}
        </span>
      ))}

      <AnimatePresence initial={false}>
        {shown && (
          <motion.span key={`${index}-${phrases[index]}`} style={{ gridArea: "1 / 1" }}>
            {words.map((word, i) => (
              <span key={i}>
                <motion.span
                  style={{ display: "inline-block", willChange: "transform, opacity, filter" }}
                  initial={reduce ? false : { opacity: 0, y: "0.45em", filter: "blur(10px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, delay: 0.25 + i * 0.07, ease } }}
                  exit={{ opacity: 0, y: "-0.35em", filter: "blur(10px)", transition: { duration: 0.45, delay: i * 0.04, ease } }}
                >
                  {word}
                </motion.span>
                {i < words.length - 1 ? " " : ""}
              </span>
            ))}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
