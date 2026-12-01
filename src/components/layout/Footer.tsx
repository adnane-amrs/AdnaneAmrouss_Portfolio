"use client";

import { site } from "@/content";
import { useLanguage } from "@/providers/LanguageProvider";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { ROUTES } from "./routes";
import { useHoverGroup } from "@/components/ui/useHoverGroup";
import styles from "./layout.module.css";

export function Footer() {
  const { t, locale } = useLanguage();
  const hover = useHoverGroup();
  const year = new Date().getFullYear();

  const links = [
    { id: "about", label: t.footer.about },
    { id: "projects", label: t.footer.work },
    { id: "contact", label: t.footer.contact },
  ];

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.footerRow}`}>
        <p>
          © {year} {site.name}. {t.footer.rights}.
        </p>
        <p className={styles.footerTagline}>{t.footer.tagline}</p>
        <nav className={styles.footerLinks} aria-label="Footer" {...hover.group}>
          {links.map((link) => (
            <TransitionLink key={link.id} href={ROUTES[link.id]} className="hover-item" {...hover.item(link.id)}>
              {hover.highlight(link.id, styles.footerHighlight)}
              {link.label}
            </TransitionLink>
          ))}
          <a href={site.cv[locale]} download className="hover-item" {...hover.item("resume")}>
            {hover.highlight("resume", styles.footerHighlight)}
            {t.nav.cta}
          </a>
        </nav>
      </div>
    </footer>
  );
}
