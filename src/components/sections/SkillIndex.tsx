"use client";

import Link from "next/link";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { useLenis } from "lenis/react";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/providers/LanguageProvider";
import { ArrowUpRight } from "@/components/ui/Icons";
import { PageIntro } from "@/components/layout/PageIntro";
import { ProjectVisual } from "@/components/widgets/ProjectVisual";
import styles from "./SkillIndex.module.css";

const pad = (n: number) => String(n).padStart(2, "0");
const ease = [0.22, 1, 0.36, 1] as const;
// Height of scrolling given to each field, in screen heights
const STEP_VH = 0.6;
// Distance between two lines of the wheel, in px (the active line sits in the band), and the size of
// the lines around the active one; phones get a tighter wheel
const WHEEL = { wide: { line: 46, scale: 0.42 }, small: { line: 27, scale: 0.5 } };

/**
 * Skills page as a scroll-driven index. Computers: the whole page is one screen that stays put:
 * the page's header line, the headline and description, then the index. Scrolling only switches
 * between the fields (the section is tall; the screen-sized stage stays on screen meanwhile). On the left, the fields form a wheel: the active one is large inside a band
 * between two rules, the others smaller and fading with distance, and each step of scrolling moves
 * the wheel one line (it loops). On the right, the notes follow the active field: what I do, focus
 * areas, tools and a related project. Clicking a field scrolls to it.
 */
export function SkillIndex() {
  const { t } = useLanguage();
  const { skills, projects } = t;
  const items = skills.items;
  const count = items.length;
  const reduce = useReducedMotion();
  const lenis = useLenis();
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  // Phones: the headline sits above the index, the wheel in the middle, the details at the bottom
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

  // Scroll to the middle of a field's stretch, so it becomes the active line
  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const range = track.offsetHeight - window.innerHeight;
    const y = top + ((i + 0.5) / count) * range;
    if (lenis) lenis.scrollTo(y, { duration: 1.1 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  const item = items[active];
  const project = projects.items.find((p) => p.slug === item.project);
  const [before, accent, after] = skills.index.title;

  return (
    <section id="skills-index" className={styles.section} aria-label={t.sections.skills}>
      {/* Phones: header line, headline and description above the index (they scroll away first) */}
      <div className={styles.mobileTop}>
        <PageIntro id="skills" />
        <div className={`container ${styles.mobileHead}`}>
          <h2 className={styles.title}>
            {before} <em>{accent}</em> {after}
          </h2>
          <p className={styles.description}>{skills.index.description}</p>
        </div>
      </div>

      {/* Tall track: its scroll position picks the active field; the stage stays on screen meanwhile */}
      <div ref={trackRef} className={styles.track} style={{ height: `calc(100svh + ${count * STEP_VH * 100}svh)` }}>
        <div className={styles.stage}>
          {/* Computers: header line, headline and description inside the screen */}
          <div className={styles.stageTop}>
            <PageIntro id="skills" />
            <motion.div
              className={`container ${styles.head}`}
              initial={{ opacity: 0, y: reduce ? 0 : 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.8, delay: reduce ? 0 : 0.1, ease }}
            >
              <h2 className={styles.title}>
                {before} <em>{accent}</em> {after}
              </h2>
              <p className={styles.description}>{skills.index.description}</p>
            </motion.div>
          </div>

          <div className={`container ${styles.grid}`}>
            {/* The band: two rules across the stage */}
            <span className={styles.ruleTop} aria-hidden />
            <span className={styles.ruleBottom} aria-hidden />

            {/* Left: the wheel of fields */}
            <ol className={styles.wheel}>
              {items.map((skill, i) => {
                // Signed distance to the active line, looping (e.g. the last field sits above the first)
                let d = (i - active + count) % count;
                if (d > count / 2) d -= count;
                const isActive = d === 0;
                // Hidden lines: too far from the band
                const far = Math.abs(d) > 2 || (count % 2 === 0 && d === -count / 2);
                return (
                  <motion.li
                    key={skill.name}
                    className={styles.line}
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
                      className={styles.lineButton}
                      data-active={isActive || undefined}
                      aria-current={isActive ? "true" : undefined}
                      tabIndex={far ? -1 : 0}
                      onClick={() => goTo(i)}
                    >
                      <span className={styles.lineNumber}>{pad(i + 1)}</span>
                      <span className={styles.lineName}>{skill.name}</span>
                    </button>
                  </motion.li>
                );
              })}
            </ol>

            {/* Notes for the active field: the right column on computers, the bottom of the screen on phones */}
            <div className={styles.details}>
            <div className={styles.notesHead}>
              <span>{skills.labels.does}</span>
              <span className={styles.counter}>
                {pad(active + 1)} / {pad(count)}
              </span>
            </div>

            <div className={styles.notes} aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={item.name}
                  initial={{ opacity: 0, y: reduce ? 0 : 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: reduce ? 0 : -8 }}
                  transition={{ duration: reduce ? 0 : 0.4, ease }}
                >
                  <p className={styles.intro}>{item.intro}</p>
                  {/* Phones: the focus areas on one line */}
                  <p className={styles.focusLine}>{item.focus.join(", ")}</p>

                  <ul className={styles.rows}>
                    {item.focus.slice(0, 4).map((focus, k) => (
                      <li key={focus}>
                        <span>{focus}</span>
                        <span className={styles.rowNumber}>{pad(k + 1)}</span>
                      </li>
                    ))}
                  </ul>

                  <p className={styles.notesLabel}>{skills.labels.stack}</p>
                  <div className={styles.stack}>
                    {item.stack.slice(0, 8).map((tool) => (
                      <span key={tool} className={styles.tool}>
                        {tool}
                      </span>
                    ))}
                  </div>

                  {project && (
                    <Link href={`/projects/${project.slug}`} className={styles.project} data-cursor="view">
                      <span className={styles.projectVisual}>
                        <ProjectVisual
                          variant={project.visual}
                          covers={project.covers}
                          coversLightTheme={project.coversLightTheme}
                          poster={project.poster}
                        />
                      </span>
                      <span className={styles.projectText}>
                        <span className={styles.notesLabel}>{skills.related}</span>
                        <span className={styles.projectTitle}>{project.title}</span>
                        <span className={styles.projectLink}>
                          {skills.labels.viewProject} <ArrowUpRight size={12} />
                        </span>
                      </span>
                    </Link>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            </div>

            {/* Bottom: where you are */}
            <div className={styles.status}>
              <span>
                {pad(active + 1)} {skills.index.of} {pad(count)} · {item.name}
              </span>
              <span className={styles.progress} aria-hidden>
                <motion.span
                  className={styles.progressFill}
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
  );
}
