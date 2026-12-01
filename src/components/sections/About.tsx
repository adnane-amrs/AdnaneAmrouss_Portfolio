"use client";

import { useLanguage } from "@/providers/LanguageProvider";
import { Reveal } from "@/components/ui/Reveal";
import { FlipText } from "@/components/ui/FlipText";
import { DiagonalReveal } from "@/components/ui/DiagonalReveal";
import { useHoverGroup } from "@/components/ui/useHoverGroup";
import styles from "./About.module.css";

const pad = (n: number) => String(n).padStart(2, "0");

/** The longer story: the hero introduces me in one line, this section gives the details. */
export function About() {
  const { t } = useLanguage();
  const hover = useHoverGroup();
  const principleHover = useHoverGroup();
  const { about } = t;

  return (
    <section id="about" className="container section">
      <div className={styles.layout}>
        <Reveal className={styles.side}>
          <p className={styles.eyebrow}>{about.eyebrow}</p>
          <h2 className={styles.heading}>
            <FlipText segments={[{ text: about.heading }]} />
          </h2>
        </Reveal>

        <Reveal delay={0.06} className={styles.body}>
          {/* The story lights up word by word, in a diagonal sweep, as it scrolls through */}
          {about.paragraphs.map((p) => (
            <DiagonalReveal key={p} text={p} />
          ))}

          <dl className={styles.facts} {...hover.group}>
            {about.facts.map((fact) => (
              <div key={fact.label} className="hover-item" {...hover.item(fact.label)}>
                {hover.highlight(fact.label, styles.factHighlight)}
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>

      {/* How I work: numbered columns under a thin rule; one card glides to the hovered column */}
      <div className={styles.principles} {...principleHover.group}>
        {about.principles.map((p, i) => (
          <Reveal
            key={p.title}
            delay={i * 0.08}
            className={`hover-item ${styles.principle}`}
            {...principleHover.item(p.title)}
          >
            {principleHover.highlight(p.title, styles.principleHighlight)}
            <span className={styles.principleNumber}>{pad(i + 1)}</span>
            <h3 className={styles.principleTitle}>{p.title}</h3>
            <DiagonalReveal className={styles.principleText} text={p.text} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
