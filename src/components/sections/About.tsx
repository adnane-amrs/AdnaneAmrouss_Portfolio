"use client";

import { useLanguage } from "@/providers/LanguageProvider";
import { Reveal } from "@/components/ui/Reveal";
import { FlipText } from "@/components/ui/FlipText";
import { Rocket, Target, Workflow } from "@/components/ui/Icons";
import { useHoverGroup } from "@/components/ui/useHoverGroup";
import styles from "./About.module.css";

const principleIcons = [<Workflow key="w" />, <Target key="t" />, <Rocket key="r" />];

/** The longer story: the hero introduces me in one line, this section gives the details. */
export function About() {
  const { t } = useLanguage();
  const hover = useHoverGroup();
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
          {about.paragraphs.map((p) => (
            <p key={p}>{p}</p>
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

      <div className={styles.principles}>
        {about.principles.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.08} className={`card ${styles.principle}`}>
            <span className="icon-dot">{principleIcons[i]}</span>
            <div>
              <h4>{p.title}</h4>
              <p>{p.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
