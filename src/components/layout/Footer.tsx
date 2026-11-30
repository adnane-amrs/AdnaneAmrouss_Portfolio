"use client";

import { site } from "@/content";
import { useLanguage } from "@/providers/LanguageProvider";
import { useScrollTo } from "@/hooks/useScrollTo";
import { useHoverGroup } from "@/components/ui/useHoverGroup";
import styles from "./layout.module.css";

export function Footer() {
  const { t } = useLanguage();
  const hover = useHoverGroup();
  const scrollTo = useScrollTo();
  const year = new Date().getFullYear();

  const links = [
    { id: "projects", label: t.footer.work },
    { id: "about", label: t.footer.about },
    { id: "contact", label: t.footer.contact },
  ];

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.footerRow}`}>
        <p>
          © {year} {site.name}
        </p>
        <p className={styles.footerTagline}>{t.footer.tagline}</p>
        <nav className={styles.footerLinks} aria-label="Footer" {...hover.group}>
          {links.map((link) => (
            <button key={link.id} type="button" className="hover-item" onClick={() => scrollTo(link.id)} {...hover.item(link.id)}>
              {hover.highlight(link.id, styles.footerHighlight)}
              {link.label}
            </button>
          ))}
        </nav>
      </div>
    </footer>
  );
}
