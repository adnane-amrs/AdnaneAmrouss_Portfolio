"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLenis } from "lenis/react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "@/providers/LanguageProvider";
import styles from "./SentDialog.module.css";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Popup shown once a message is sent: the page dims and blurs, a card springs up, a check mark
 * draws itself inside a lime circle, and the text follows. Closes with the button, Esc or a click
 * outside; while open the page doesn't scroll and focus stays in the card. The parent puts focus
 * back where it belongs in `onClose` (the send button was disabled while sending, so it lost focus).
 */
export function SentDialog({ open, email, onClose }: { open: boolean; email: string; onClose: () => void }) {
  const { t } = useLanguage();
  const c = t.contactPage;
  const reduce = useReducedMotion();
  const lenis = useLenis();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    const focus = window.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 120);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      // Only one control inside: keep Tab on it
      if (e.key === "Tab") {
        e.preventDefault();
        closeRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      window.clearTimeout(focus);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, lenis, onClose]);

  if (!mounted) return null;

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0 : 0.5, delay: reduce ? 0 : delay, ease },
  });

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className={styles.backdrop}
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.3, delay: reduce ? 0 : 0.05 } }}
          transition={{ duration: reduce ? 0 : 0.35 }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="sent-title"
            aria-describedby="sent-body"
            className={`card ${styles.dialog}`}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: reduce ? 0 : 28, scale: reduce ? 1 : 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduce ? 0 : 14, scale: reduce ? 1 : 0.97, transition: { duration: reduce ? 0 : 0.25, ease } }}
            transition={reduce ? { duration: 0 } : { type: "spring", bounce: 0.28, duration: 0.6 }}
          >
            {/* Lime circle pops in, a soft ring pulses out once, then the check draws itself */}
            <div className={styles.badge} aria-hidden>
              {!reduce && (
                <motion.span
                  className={styles.pulse}
                  initial={{ scale: 0.6, opacity: 0.7 }}
                  animate={{ scale: 1.9, opacity: 0 }}
                  transition={{ duration: 1.1, delay: 0.3, ease: "easeOut" }}
                />
              )}
              <motion.span
                className={styles.circle}
                initial={{ scale: reduce ? 1 : 0 }}
                animate={{ scale: 1 }}
                transition={reduce ? { duration: 0 } : { type: "spring", bounce: 0.45, duration: 0.6, delay: 0.12 }}
              >
                <svg viewBox="0 0 24 24" width="30" height="30">
                  <motion.path
                    d="M5.5 12.5l4.2 4.2L18.5 7.8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: reduce ? 1 : 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: reduce ? 0 : 0.45, delay: reduce ? 0 : 0.42, ease: "easeOut" }}
                  />
                </svg>
              </motion.span>
            </div>

            <motion.h2 id="sent-title" className={styles.title} {...rise(0.3)}>
              {c.sentTitle}
            </motion.h2>
            <motion.p id="sent-body" className={styles.body} {...rise(0.38)}>
              {c.sentBody}
            </motion.p>
            {email && (
              <motion.p className={styles.replyTo} {...rise(0.44)}>
                <span>{c.sentReplyTo}</span>
                <span className={styles.email}>{email}</span>
              </motion.p>
            )}
            <motion.div {...rise(0.5)}>
              <button ref={closeRef} type="button" className={`btn btn-light ${styles.close}`} onClick={onClose}>
                {t.nav.close}
              </button>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
