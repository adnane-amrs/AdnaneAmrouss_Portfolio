"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/providers/LanguageProvider";
import styles from "./ThemeToggle.module.css";

type Theme = "dark" | "light";

const THEME_COLOR: Record<Theme, string> = { dark: "#0a0a0a", light: "#efeeea" };

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === "light") root.setAttribute("data-theme", "light");
  else root.removeAttribute("data-theme");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
  try {
    localStorage.setItem("theme", theme);
  } catch {
    /* private mode: the choice just isn't remembered */
  }
}

/**
 * Round light/dark switch (lives in the top bar): a half-filled circle that turns half a turn when
 * the theme changes. The saved choice is applied before paint by a script in the root layout.
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { t } = useLanguage();
  const [theme, setTheme] = useState<Theme>("dark");

  // Read what the pre-paint script applied
  useEffect(() => {
    const current: Theme = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    setTheme(current);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[current]);
  }, []);

  const next: Theme = theme === "dark" ? "light" : "dark";
  const label = next === "light" ? t.nav.theme.toLight : t.nav.theme.toDark;

  return (
    <button
      type="button"
      className={`${styles.toggle} ${className}`}
      aria-label={label}
      title={label}
      onClick={() => {
        applyTheme(next);
        setTheme(next);
      }}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 20 20"
        aria-hidden
        className={styles.icon}
        style={{ rotate: theme === "light" ? "180deg" : "0deg" }}
      >
        <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M10 2a8 8 0 0 0 0 16Z" fill="currentColor" />
      </svg>
    </button>
  );
}
