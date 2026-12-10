"use client";

import Link from "next/link";
import { site, type Project } from "@/content";
import { useLanguage } from "@/providers/LanguageProvider";
import { Github } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { DiagonalReveal } from "@/components/ui/DiagonalReveal";
import { ProjectVisual } from "@/components/widgets/ProjectVisual";
import styles from "./Projects.module.css";

/**
 * Selected work, laid out like the reference: the first project as a wide, shorter
 * featured card, then the rest two per row. An odd slot is filled with a GitHub card.
 */
export function Projects() {
  const { t } = useLanguage();
  const { projects } = t;
  const [featured, ...rest] = projects.items;

  return (
    <section id="projects" className="container section">
      <Reveal className="section-head">
        <h2>{t.sections.work}</h2>
        <DiagonalReveal text={t.sections.workIntro} />
      </Reveal>

      <div className={styles.list}>
        {featured && <ProjectCard project={featured} featured />}

        {rest.length > 0 && (
          <div className={styles.grid}>
            {rest.map((project, i) => (
              <ProjectCard key={project.slug} project={project} delay={i * 0.08} />
            ))}
            {rest.length % 2 === 1 && <MoreCard delay={rest.length * 0.08} />}
          </div>
        )}
      </div>
    </section>
  );
}

function ProjectCard({ project, featured = false, delay = 0 }: { project: Project; featured?: boolean; delay?: number }) {
  const { t } = useLanguage();
  const { projects } = t;

  return (
    <Reveal delay={delay} className={`card ${styles.card} ${featured ? styles.featured : styles.small}`}>
      {/* Overlay link keeps the whole card clickable without nesting the "View code" link inside it */}
      <Link
        href={`/projects/${project.slug}`}
        className={styles.cardLink}
        data-cursor="view"
        aria-label={`${projects.viewProject}: ${project.title}`}
      />

      <div className={styles.media}>
        <ProjectVisual
          variant={project.visual}
          // The wide featured card swaps in the wide version of the cover when there is one
          covers={featured && project.coverWide && project.covers ? [project.coverWide, ...project.covers.slice(1)] : project.covers}
          coversLightTheme={
            featured && project.coverWideLightTheme && project.coversLightTheme
              ? [project.coverWideLightTheme, ...project.coversLightTheme.slice(1)]
              : project.coversLightTheme
          }
          poster={project.poster}
          className={styles.visual}
        />
        {featured && <span className={styles.flag}>{projects.featured}</span>}
      </div>

      {/* Always visible under the picture (as in the reference): title and year, the short
          description, and the field and main tools as tags */}
      <div className={styles.meta}>
        <div className={styles.metaText}>
          <h3 className={styles.title}>
            {project.title}
            <span>{project.period}</span>
          </h3>
          <p className={styles.desc}>{project.description}</p>
        </div>
        <div className={styles.chips}>
          <span className="chip">{project.category}</span>
          {project.stack.slice(0, 2).map((s) => (
            <span key={s} className="chip">
              {s}
            </span>
          ))}
        </div>
      </div>
    </Reveal>
  );
}

function MoreCard({ delay }: { delay: number }) {
  const { t } = useLanguage();
  const { more } = t.projects;

  return (
    <Reveal delay={delay} className={`card ${styles.card} ${styles.small}`}>
      <a
        href={site.github}
        target="_blank"
        rel="noreferrer"
        className={styles.cardLink}
        data-cursor="view"
        aria-label={more.title}
      />
      <div className={styles.media}>
        <div className={styles.moreStage} aria-hidden>
          <Github size={220} className={styles.moreMark} />
          <div className={styles.term}>
            <div className={styles.termBar}>
              <span />
              <span />
              <span />
              <p>zsh</p>
            </div>
            <p>
              <span className={styles.prompt}>$</span> git clone github.com/{site.githubHandle}
            </p>
            <p className={styles.termMuted}>Cloning into &apos;data-projects&apos;…</p>
            <p className={styles.termMuted}>remote: Enumerating objects: done.</p>
            <p>
              <span className={styles.ok}>✓</span> ready <span className={styles.cursor} />
            </p>
          </div>
        </div>
      </div>

      <div className={styles.meta}>
        <div className={styles.metaText}>
          <h3 className={styles.title}>
            {more.title}
            <span>@{site.githubHandle}</span>
          </h3>
          <p className={styles.desc}>{more.text}</p>
        </div>
        <div className={styles.chips}>
          <span className="chip">
            <Github size={11} /> {more.cta}
          </span>
        </div>
      </div>
    </Reveal>
  );
}
