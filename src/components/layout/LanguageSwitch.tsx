"use client";

import { motion } from "framer-motion";
import { locales } from "@/content";
import { useLanguage } from "@/providers/LanguageProvider";
import styles from "./LanguageSwitch.module.css";

/** EN | FR switch; the pill slides to the chosen language. `tone` keeps the pill animations of two switches apart. */
export function LanguageSwitch({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  const { locale, setLocale } = useLanguage();

  return (
    <div className={`${styles.lang} ${className}`} role="group" aria-label="Language">
      {locales.map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLocale(code)}
          aria-pressed={locale === code}
          className={`${styles.option} ${locale === code ? styles.active : ""}`}
        >
          {locale === code && (
            <motion.span layoutId={`lang-pill-${tone}`} className={styles.pill} transition={{ type: "spring", bounce: 0.2, duration: 0.5 }} />
          )}
          <span className={styles.label}>{code.toUpperCase()}</span>
        </button>
      ))}
    </div>
  );
}
