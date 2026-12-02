"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/providers/LanguageProvider";
import { ArrowLeft, ArrowRight } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { useHoverGroup } from "@/components/ui/useHoverGroup";
import type { Degree } from "@/content/types";
import { OrgLogo } from "./OrgLogo";
import experienceStyles from "./Experience.module.css";
import styles from "./Education.module.css";

const ease = [0.22, 1, 0.36, 1] as const;
// Distance between two degrees on the ruler, and minor ticks between them
const STEP = { wide: 176, narrow: 78 };
const MINOR_TICKS = 7;

/** Graduation year: the last year of a period such as "2024 – 2026". */
const endYear = (period: string) => period.split(/[–-]/).pop()?.trim() ?? period;

/**
 * Degrees as a timeline card (oldest to latest): a big graduation year that rolls when it changes,
 * the degree, an accent panel with the school, and a ruler that glides so the chosen year sits under
 * the needle. Arrows, the years on the ruler and the keyboard arrows all move through it.
 */
export function Education() {
  const { t } = useLanguage();
  const { education } = t;
  const reduce = useReducedMotion();
  const langHover = useHoverGroup();
  const degrees = [...education.items].reverse(); // oldest first, left to right
  const last = degrees.length - 1;
  const [[index, direction], setState] = useState<[number, number]>([last, 0]); // start on the latest degree
  const [step, setStep] = useState(STEP.wide);
  const rulerRef = useRef<HTMLDivElement>(null);
  const [rulerWidth, setRulerWidth] = useState(0);

  const go = (next: number) => {
    const clamped = Math.max(0, Math.min(last, next));
    if (clamped !== index) setState([clamped, clamped > index ? 1 : -1]);
  };

  // Ruler geometry follows the card width
  useEffect(() => {
    const el = rulerRef.current;
    if (!el) return;
    const measure = () => {
      setRulerWidth(el.clientWidth);
      setStep(window.innerWidth < 640 ? STEP.narrow : STEP.wide);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const degree = degrees[index];
  const counter = (n: number) => String(n).padStart(2, "0");
  // Slide the track so the active year sits under the centred needle
  const trackX = rulerWidth / 2 - index * step;
  const slide = reduce ? { duration: 0 } : { duration: 0.75, ease };

  return (
    <section id="education" className="container section">
      <Reveal className="section-head">
        <div>
          <h2>{education.title}</h2>
          <p>{education.label}</p>
        </div>
      </Reveal>

      <Reveal
        className={`card ${styles.timeline}`}
        // Arrow keys move through the degrees while the timeline has focus
        onKeyDown={(e: React.KeyboardEvent) => {
          if (e.key === "ArrowRight") go(index + 1);
          if (e.key === "ArrowLeft") go(index - 1);
        }}
      >
        <div className={styles.head}>
          <span className={styles.eyebrow}>
            <span className={styles.dot} aria-hidden />
            {education.label}
          </span>
          <div className={styles.nav}>
            <span className={styles.count}>
              {counter(index + 1)} / {counter(degrees.length)}
            </span>
            <button type="button" className={styles.arrow} onClick={() => go(index - 1)} disabled={index === 0} aria-label={t.nav.prev}>
              <ArrowLeft size={15} />
            </button>
            <button type="button" className={styles.arrow} onClick={() => go(index + 1)} disabled={index === last} aria-label={t.nav.next}>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>

        <div className={styles.body} aria-live="polite">
          <div className={styles.text}>
            {/* The graduation year rolls up (forward) or down (back) */}
            <div className={styles.yearBox}>
              <AnimatePresence initial={false} custom={direction} mode="popLayout">
                <motion.span
                  key={degree.period}
                  className={styles.year}
                  custom={direction}
                  variants={{
                    enter: (d: number) => ({ y: d >= 0 ? "100%" : "-100%", opacity: 0 }),
                    center: { y: "0%", opacity: 1 },
                    exit: (d: number) => ({ y: d >= 0 ? "-100%" : "100%", opacity: 0 }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={slide}
                >
                  {endYear(degree.period)}
                </motion.span>
              </AnimatePresence>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={degree.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: reduce ? 0 : 0.3, ease }}
              >
                <p className={styles.chapter}>
                  <span>{counter(index + 1)}</span>
                  <span className={styles.rule} aria-hidden />
                  <span>{degree.level}</span>
                </p>
                <h3 className={styles.title}>{degree.title}</h3>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Accent panel: the school. Every school is also laid out invisibly in the same spot, so
              the panel always takes the height of the tallest one at this screen width: long names
              wrapping on a phone never spill out, and switching schools never makes it jump. */}
          <div className={`card-cream ${styles.panel}`}>
            {degrees.map((d) => (
              <div key={d.title} className={`${styles.panelInner} ${styles.panelSizer}`} aria-hidden>
                <SchoolDetails degree={d} />
              </div>
            ))}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={degree.title}
                className={styles.panelInner}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.3 }}
              >
                <SchoolDetails degree={degree} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Ruler: years with minor ticks; the track glides under the fixed needle */}
        <div ref={rulerRef} className={styles.ruler}>
          <motion.div className={styles.track} initial={false} animate={{ x: trackX }} transition={slide}>
            {/* progress line from the first degree up to the active one */}
            <motion.span
              className={styles.progress}
              initial={false}
              animate={{ width: index * step }}
              transition={slide}
              aria-hidden
            />
            {degrees.map((d, i) => (
              <div key={d.title} className={styles.mark} style={{ left: i * step }}>
                <button
                  type="button"
                  className={`${styles.markYear} ${i === index ? styles.markActive : ""}`}
                  onClick={() => go(i)}
                  aria-label={`${endYear(d.period)} · ${d.level}`}
                  aria-current={i === index ? "step" : undefined}
                >
                  {endYear(d.period)}
                </button>
                <span className={styles.majorTick} aria-hidden />
                {i < last &&
                  Array.from({ length: MINOR_TICKS }, (_, k) => (
                    <span key={k} className={styles.minorTick} style={{ left: ((k + 1) * step) / (MINOR_TICKS + 1) }} aria-hidden />
                  ))}
              </div>
            ))}
          </motion.div>
          <span className={styles.needle} aria-hidden />
        </div>
      </Reveal>

      <Reveal delay={0.08} className={`card ${experienceStyles.languages}`}>
        <span className="label">{education.languagesTitle}</span>
        <ul {...langHover.group}>
          {education.languages.map((lang) => {
            const level = Math.max(0, Math.min(5, lang.score));
            return (
              <li key={lang.name} className="hover-item" {...langHover.item(lang.name)}>
                {langHover.highlight(lang.name, experienceStyles.langHighlight)}
                <div>
                  <h4>{lang.name}</h4>
                  <p>{lang.level}</p>
                </div>
                <span className={experienceStyles.meter} aria-hidden>
                  {[0, 1, 2, 3, 4].map((n) => (
                    <span key={n} className={n < level ? experienceStyles.on : ""} />
                  ))}
                </span>
              </li>
            );
          })}
        </ul>
      </Reveal>
    </section>
  );
}

/** The panel's content: school logo, name, university, then level, years and city */
function SchoolDetails({ degree }: { degree: Degree }) {
  return (
    <>
      <OrgLogo logo={degree.logo} fallback={degree.school} size={64} />
      <div>
        <p className={styles.school}>{degree.school}</p>
        {degree.university && <p className={styles.university}>{degree.university}</p>}
        <dl className={styles.facts}>
          <div>
            <dt>{degree.level}</dt>
            <dd>{degree.period}</dd>
          </div>
          <div>
            <dt>·</dt>
            <dd>{degree.location}</dd>
          </div>
        </dl>
      </div>
    </>
  );
}
