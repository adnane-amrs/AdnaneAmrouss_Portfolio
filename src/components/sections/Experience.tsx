"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { useHoverGroup } from "@/components/ui/useHoverGroup";
import { contentMotion, panelMotion } from "@/components/ui/panelMotion";
import { site } from "@/content";
import { useLanguage } from "@/providers/LanguageProvider";
import { ArrowUpRight } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { Education } from "./Education";
import { OrgLogo } from "./OrgLogo";
import styles from "./Experience.module.css";

/**
 * Internships as a hover list: one row per job (logo, role, company / place, dates). A highlight
 * glides to the row under the pointer (or keyboard focus). Clicking a row unfolds what I did there;
 * the latest one starts open.
 */
export function Experience() {
  const { t, locale } = useLanguage();
  const { experience } = t;
  const reduce = useReducedMotion();
  const hover = useHoverGroup();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <>
      <section id="experience" className="container section">
        <Reveal className="section-head">
          <div>
            <h2>{t.sections.experience}</h2>
            <p>{experience.label}</p>
          </div>
          <a href={site.cv[locale]} download className="btn btn-ghost">
            {experience.cta} <ArrowUpRight />
          </a>
        </Reveal>

        <Reveal>
          <ol className={styles.list} {...hover.group}>
            {experience.items.map((job, i) => {
              const isOpen = open === i;
              const panelId = `job-${i}`;
              return (
                <li key={`${job.company}-${job.period}`} className={`hover-item ${styles.item}`} {...hover.item(String(i))}>
                  {/* The open row keeps its card; the gliding highlight moves between rows */}
                  {hover.pinned(isOpen, styles.highlight)}
                  {hover.highlight(String(i), styles.highlight)}

                  <button
                    type="button"
                    className={styles.row}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    <OrgLogo logo={job.logo} fallback={job.company} size={36} />
                    <span className={styles.role}>
                      {job.role}
                      <span className={styles.company}>{job.company}</span>
                      {i === 0 && (
                        <span className={`badge ${styles.latest}`}>
                          <span className="badge-dot" aria-hidden />
                          {experience.latest}
                        </span>
                      )}
                    </span>
                    <span className={styles.place}>{job.location}</span>
                    <span className={styles.period}>{job.period}</span>
                    <span className={styles.toggle} data-open={isOpen || undefined} aria-hidden />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        className={styles.panel}
                        {...panelMotion(reduce)}
                      >
                        <div className={styles.panelInner}>
                          <motion.ul className={styles.points} {...contentMotion(reduce, 0)}>
                            {job.points.map((point) => (
                              <li key={point}>{point}</li>
                            ))}
                          </motion.ul>
                          <motion.div className={styles.tags} {...contentMotion(reduce, 1)}>
                            {job.tags.map((tag) => (
                              <span key={tag} className="chip">
                                {tag}
                              </span>
                            ))}
                          </motion.div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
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
