"use client";

import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { useLenis } from "lenis/react";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/providers/LanguageProvider";
import { Education } from "./Education";
import { OrgLogo } from "./OrgLogo";
import index from "./SkillIndex.module.css";
import styles from "./ExperienceIndex.module.css";
import experienceStyles from "./Experience.module.css";

const pad = (n: number) => String(n).padStart(2, "0");
const ease = [0.22, 1, 0.36, 1] as const;
// Height of scrolling given to each job, in screen heights
const STEP_VH = 0.6;
// Distance between two lines of the wheel, in px, and the size of the lines around the active one
const WHEEL = { wide: { line: 42, scale: 0.46 }, small: { line: 33, scale: 0.8 } };

/**
 * Experience as a scroll-driven index, built like the Skills page: the section header scrolls in,
 * then one screen stays put while scrolling switches between the jobs. On the left, the roles form a
 * wheel (the active one large inside a band between two rules, the others smaller and fading, looping).
 * On the right, the details follow the active job: company, place and dates, what I did and the tools.
 * Clicking a role scrolls to it. Education follows.
 */
export function Experience() {
  const { t } = useLanguage();
  const { experience, skills } = t;
  const items = experience.items;
  const count = items.length;
  const reduce = useReducedMotion();
  const lenis = useLenis();
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [small, setSmall] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 899px)");
    const sync = () => setSmall(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const { line: LINE, scale: SIDE_SCALE } = small ? WHEEL.small : WHEEL.wide;

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next = Math.min(count - 1, Math.max(0, Math.floor(v * count)));
    setActive((a) => (a === next ? a : next));
  });

  // Scroll to the middle of a job's stretch, so it becomes the active line
  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const range = track.offsetHeight - window.innerHeight;
    const y = top + ((i + 0.5) / count) * range;
    if (lenis) lenis.scrollTo(y, { duration: 1.1 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  const job = items[active];
  const [before, accent, after] = experience.index.title;

  return (
    <>
      <section id="experience" className={index.section} aria-label={t.sections.experience}>
        {/* Phones: the headline above the index (it scrolls away first) */}
        <div className={`container ${styles.mobileHead}`}>
          <h2 className={index.title}>
            {before} <em>{accent}</em> {after}
          </h2>
          <p className={index.description}>{experience.index.description}</p>
        </div>

        {/* The company logos: fetch them now so they never show up empty */}
        <div className={experienceStyles.preload} aria-hidden>
          {items.map((item) => (
            <OrgLogo key={`${item.company}-${item.period}`} logo={item.logo} fallback={item.company} size={40} eager />
          ))}
        </div>

        {/* Tall track: its scroll position picks the active job; the stage stays on screen meanwhile */}
        <div ref={trackRef} className={index.track} style={{ height: `calc(100svh + ${count * STEP_VH * 100}svh)` }}>
          <div className={index.stage}>
            {/* Computers: the headline inside the screen, above the wheel (as on Skills) */}
            <motion.div
              className={`container ${index.head} ${styles.stageHead}`}
              initial={{ opacity: 0, y: reduce ? 0 : 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: reduce ? 0 : 0.8, ease }}
            >
              <h2 className={index.title}>
                {before} <em>{accent}</em> {after}
              </h2>
              <p className={index.description}>{experience.index.description}</p>
            </motion.div>

            <div className={`container ${index.grid} ${styles.grid}`}>
              <span className={index.ruleTop} aria-hidden />
              <span className={index.ruleBottom} aria-hidden />

              {/* Left: the wheel of roles */}
              <ol className={index.wheel}>
                {items.map((item, i) => {
                  let d = (i - active + count) % count;
                  if (d > count / 2) d -= count;
                  const isActive = d === 0;
                  const far = Math.abs(d) > 2 || (count % 2 === 0 && d === -count / 2);
                  return (
                    <motion.li
                      key={`${item.company}-${item.period}`}
                      className={index.line}
                      style={{ pointerEvents: far ? "none" : undefined }}
                      initial={false}
                      animate={{
                        y: d * LINE + (d > 0 ? LINE * 0.9 : d < 0 ? -LINE * 0.6 : 0),
                        scale: isActive ? 1 : SIDE_SCALE,
                        opacity: far ? 0 : isActive ? 1 : 0.55 - Math.abs(d) * 0.15,
                      }}
                      transition={reduce ? { duration: 0 } : { duration: 0.65, ease }}
                      aria-hidden={far || undefined}
                    >
                      <button
                        type="button"
                        className={index.lineButton}
                        data-active={isActive || undefined}
                        aria-current={isActive ? "true" : undefined}
                        tabIndex={far ? -1 : 0}
                        onClick={() => goTo(i)}
                      >
                        <span className={index.lineNumber}>{pad(i + 1)}</span>
                        <span className={`${index.lineName} ${styles.lineName}`}>{item.role}</span>
                      </button>
                    </motion.li>
                  );
                })}
              </ol>

              {/* Details for the active job */}
              <div className={index.details}>
                <div className={index.notesHead}>
                  <span>{experience.columns[2]}</span>
                  <span className={index.counter}>
                    {pad(active + 1)} / {pad(count)}
                  </span>
                </div>

                <div className={index.notes} aria-live="polite">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={`${job.company}-${job.period}`}
                      initial={{ opacity: 0, y: reduce ? 0 : 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: reduce ? 0 : -8 }}
                      transition={{ duration: reduce ? 0 : 0.4, ease }}
                    >
                      {/* Who and where: logo, company, then place and dates */}
                      <div className={styles.company}>
                        <span className={styles.logo}>
                          <OrgLogo logo={job.logo} fallback={job.company} size={40} />
                        </span>
                        <span className={styles.companyText}>
                          <span className={styles.companyName}>
                            {job.company}
                            {active === 0 && (
                              <span className={`badge ${styles.latest}`}>
                                <span className="badge-dot" aria-hidden />
                                {experience.latest}
                              </span>
                            )}
                          </span>
                          <span className={styles.meta}>
                            {job.location} · {job.period}
                          </span>
                        </span>
                      </div>

                      <ul className={styles.points}>
                        {job.points.map((point, k) => (
                          <li key={point}>
                            <span>{point}</span>
                            <span className={index.rowNumber}>{pad(k + 1)}</span>
                          </li>
                        ))}
                      </ul>

                      <p className={`${index.notesLabel} ${styles.toolsLabel}`}>{skills.labels.stack}</p>
                      <div className={index.stack}>
                        {job.tags.map((tag) => (
                          <span key={tag} className={`${index.tool} ${styles.tool}`}>
                            {tag}
                          </span>
                        ))}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Bottom: where you are */}
              <div className={index.status}>
                <span>
                  {pad(active + 1)} {skills.index.of} {pad(count)}
                  <span className={styles.statusRole}> · {job.role}</span>
                </span>
                <span className={index.progress} aria-hidden>
                  <motion.span
                    className={index.progressFill}
                    initial={false}
                    animate={{ scaleX: (active + 1) / count }}
                    transition={reduce ? { duration: 0 } : { duration: 0.6, ease }}
                  />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Education />
    </>
  );
}
