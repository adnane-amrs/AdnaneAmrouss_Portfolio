"use client";

import { motion } from "framer-motion";
import { useLanguage } from "@/providers/LanguageProvider";
import { pageNumber } from "./routes";

/**
 * Thin editorial line at the top of each inner page: "(02) Work" on the left, who and where on the
 * right, over a hairline. Marks the page the visitor is on, like a chapter heading.
 */
export function PageIntro({ id }: { id: string }) {
  const { t } = useLanguage();
  const label = t.nav.links.find((link) => link.id === id)?.label ?? "";

  return (
    // The outer box keeps the page's side margins; the line itself spans the content width
    <div className="container page-intro-wrap">
      <motion.div
        className="page-intro"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <span>
          <span className="page-intro-number">({pageNumber(id)})</span> {label}
        </span>
        <span>{t.hero.role}</span>
      </motion.div>
    </div>
  );
}
