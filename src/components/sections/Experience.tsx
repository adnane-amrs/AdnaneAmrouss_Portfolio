"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { useHoverGroup } from "@/components/ui/useHoverGroup";
import { site } from "@/content";
import { useLanguage } from "@/providers/LanguageProvider";
import { ArrowUpRight } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { Education } from "./Education";
import { OrgLogo } from "./OrgLogo";
import styles from "./Experience.module.css";

const ease = [0.22, 1, 0.36, 1] as const;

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
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: reduce ? 0 : 0.45, ease }}
                      >
                        <div className={styles.panelInner}>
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
