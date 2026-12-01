"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useRef, useState } from "react";
import { useLanguage } from "@/providers/LanguageProvider";
import { ArrowRight } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { SMOOTH } from "@/components/ui/panelMotion";
import { Education } from "./Education";
import { OrgLogo } from "./OrgLogo";
import styles from "./Experience.module.css";

const ease = [0.22, 1, 0.36, 1] as const;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Internships as an expand-on-hover list: at rest every row is compact (a big number, the role in
 * grey, a round arrow). The row under the mouse opens: the role darkens, the details appear (company,
 * place, dates, what I did, skills) and a tilted card with the company logo floats in beside them.
 * Phones and tablets: a tap opens a row (and closes it). Keyboard focus opens it too.
 */
export function Experience() {
  const { t } = useLanguage();
  const { experience } = t;
  const reduce = useReducedMotion();
  const [active, setActive] = useState<number | null>(null);
  // Mouse: hover decides, so a click shouldn't close the row under the pointer
  const lastPointer = useRef<string>("mouse");

  return (
    <>
      <section id="experience" className="container section">
        <Reveal className="section-head">
          <div>
            <h2>{t.sections.experience}</h2>
            <p>{experience.label}</p>
          </div>
        </Reveal>

        {/* The logo cards appear on hover: fetch their images now so they never show up empty */}
        <div className={styles.preload} aria-hidden>
          {experience.items.map((job) => (
            <OrgLogo key={`${job.company}-${job.period}`} logo={job.logo} fallback={job.company} size={64} eager />
          ))}
        </div>

        <Reveal>
          <ol className={styles.list} onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}>
            {experience.items.map((job, i) => {
              const isOpen = active === i;
              const panelId = `job-${i}`;
              return (
                <li
                  key={`${job.company}-${job.period}`}
                  className={styles.item}
                  data-open={isOpen || undefined}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                >
                  <span className={styles.number} aria-hidden>
                    {pad(i + 1)}
                  </span>

                  <div className={styles.body}>
                    <button
                      type="button"
                      className={styles.row}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onPointerDown={(e) => (lastPointer.current = e.pointerType)}
                      onClick={() => {
                        if (lastPointer.current === "mouse") setActive(i);
                        else setActive(isOpen ? null : i);
                        lastPointer.current = "mouse";
                      }}
                      onFocus={(e) => e.currentTarget.matches(":focus-visible") && setActive(i)}
                    >
                      <span className={styles.role}>
                        {job.role}
                        {i === 0 && (
                          <span className={`badge ${styles.latest}`}>
                            <span className="badge-dot" aria-hidden />
                            {experience.latest}
                          </span>
                        )}
                      </span>
                      <span className={styles.arrow} aria-hidden>
                        <ArrowRight size={15} />
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          className={styles.panel}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{
                            height: "auto",
                            opacity: 1,
                            transition: reduce ? { duration: 0 } : { height: { duration: 0.55, ease: SMOOTH }, opacity: { duration: 0.35, delay: 0.05 } },
                          }}
                          exit={{
                            height: 0,
                            opacity: 0,
                            transition: reduce ? { duration: 0 } : { height: { duration: 0.4, ease: SMOOTH }, opacity: { duration: 0.2 } },
                          }}
                        >
                          <div className={styles.panelInner}>
                            <motion.div
                              className={styles.text}
                              initial={{ opacity: 0, y: reduce ? 0 : 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: reduce ? 0 : 0.45, delay: reduce ? 0 : 0.12, ease }}
                            >
                              <p className={styles.meta}>
                                <span>{job.company}</span>
                                <span aria-hidden>·</span>
                                <span>{job.location}</span>
                                <span aria-hidden>·</span>
                                <span className={styles.metaPeriod}>{job.period}</span>
                              </p>
                              <ul className={styles.points}>
                                {job.points.map((point) => (
                                  <li key={point}>{point}</li>
                                ))}
                              </ul>
                              <div className={styles.tags}>
                                {job.tags.map((tag) => (
                                  <span key={tag} className="chip">
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            </motion.div>

                            {/* The tilted card with the company logo, floating in */}
                            <motion.div
                              className={`card-cream ${styles.visual}`}
                              aria-hidden
                              initial={{ opacity: 0, rotate: reduce ? -4 : -11, y: reduce ? 0 : 18, scale: reduce ? 1 : 0.9 }}
                              animate={{ opacity: 1, rotate: -4, y: 0, scale: 1 }}
                              transition={reduce ? { duration: 0 } : { type: "spring", bounce: 0.3, duration: 0.7, delay: 0.08 }}
                            >
                              <OrgLogo logo={job.logo} fallback={job.company} size={64} />
                              <span className={styles.visualCompany}>{job.company}</span>
                              <span className={styles.visualPeriod}>{job.period}</span>
                            </motion.div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </li>
              );
            })}
          </ol>
        </Reveal>
      </section>
      <Education />
    </>
  );
}
