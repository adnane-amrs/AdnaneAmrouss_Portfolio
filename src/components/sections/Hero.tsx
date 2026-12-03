"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { site } from "@/content";
import { useLanguage } from "@/providers/LanguageProvider";
import { ArrowUpRight, MapPin } from "@/components/ui/Icons";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { FlipText } from "@/components/ui/FlipText";
import { RotatingWords } from "@/components/ui/RotatingWords";
import { useHoverGroup } from "@/components/ui/useHoverGroup";
import { useIntroDone } from "@/components/layout/Intro";
import styles from "./Hero.module.css";

const ease = [0.22, 1, 0.36, 1] as const;
// Entrance offset so the cards build in while the intro curtains slide away.
const INTRO_OFFSET = 0.35;


const TOOLS = [
  "Python",
  "PyTorch",
  "Apache Spark",
  "Kafka",
  "dbt",
  "TensorFlow",
  "Azure",
  "Docker",
  "MLflow",
  "Power BI",
  "OpenCV",
  "Terraform",
];

const pad = (n: number) => String(n).padStart(2, "0");

/** Entrance that waits for the intro loader to start revealing the page */
function useEnter() {
  const ready = useIntroDone();
  return {
    ready,
    enter: (delay: number) => ({
      initial: { opacity: 0, y: 24 },
      animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
      transition: { duration: 0.9, delay: delay + INTRO_OFFSET, ease },
    }),
  };
}

/**
 * The home page hero: the intro card (who, availability, a headline, actions) and the portrait, then the
 * quick numbers (local time, internships, what I'm looking for, graduation) and the tools strip.
 */
export function Hero() {
  const { t, locale } = useLanguage();
  const { hero, stats } = t;
  const { ready, enter } = useEnter();
  // Phones have no hover: a tap on the portrait switches to the second photo and back
  const [altPhoto, setAltPhoto] = useState(false);

  return (
    <section id="top" className={`container ${styles.hero}`}>
      <div className={styles.top}>
        <motion.div className={`card ${styles.intro}`} {...enter(0)}>
          {/* Who: avatar, name and role, with the availability badge on the right (Sunroom) */}
          <div className={styles.head}>
            <div className={styles.person}>
              <span className={styles.avatar}>
                <Image src={site.avatar} alt="" fill sizes="48px" className={styles.cover} />
              </span>
              <span className={styles.personText}>
                <strong>{site.name}</strong>
                <span>{hero.role}</span>
              </span>
            </div>
            {/* Hidden on phones and tablets: the top bar says "Available now" there */}
            <span className={`badge ${styles.headBadge}`}>
              <span className="badge-dot" aria-hidden />
              {hero.available}
            </span>
          </div>

          <div>
            {/* The statement, large: the start flips in once on load, then its ending changes every
                few seconds (models, pipelines, dashboards, decisions). Screen readers get one sentence. */}
            <h1 className={styles.headline} aria-label={`${hero.headline} ${hero.headlineEndings[0]}`}>
              <span aria-hidden>
                <FlipText segments={[{ text: hero.headline }]} trigger="load" play={ready} delay={0.2 + INTRO_OFFSET} duration={1.1} />
              </span>
              <RotatingWords phrases={hero.headlineEndings} play={ready} delay={0.75 + INTRO_OFFSET} className={styles.headlineEnd} />
            </h1>
            <motion.p className={styles.bio} {...enter(0.4)}>
              {hero.bio}
            </motion.p>
            <motion.p className={styles.where} {...enter(0.46)}>
              <MapPin /> {hero.remote}
            </motion.p>
            <motion.div className={styles.actions} {...enter(0.52)}>
              <TransitionLink href="/contact" className="btn btn-light">
                {hero.cta} <ArrowUpRight />
              </TransitionLink>
              <TransitionLink href="/work" className="btn btn-ghost">
                {hero.secondary}
              </TransitionLink>
            </motion.div>
          </div>
        </motion.div>

        <motion.div
          className={`card ${styles.portrait}`}
          data-alt={altPhoto || undefined}
          onPointerUp={(e) => e.pointerType !== "mouse" && setAltPhoto((v) => !v)}
          {...enter(0.08)}
        >
          <Image
            src={site.photo}
            alt={site.name}
            fill
            priority
            sizes="(max-width: 860px) 100vw, 400px"
            className={`${styles.cover} ${styles.photo}`}
          />
          {/* The second photo (lime glow) on top, faded in on hover */}
          <Image
            src={site.photoHover}
            alt=""
            aria-hidden
            fill
            sizes="(max-width: 860px) 100vw, 400px"
            className={`${styles.cover} ${styles.photo} ${styles.photoAlt}`}
          />
          <span className={styles.locationChip}>
            <MapPin /> {hero.location}
          </span>
        </motion.div>
      </div>

      <div className={styles.stats}>
        <motion.div className={`card ${styles.stat}`} {...enter(0.18)}>
          <LocalTime label={stats.localTime} day={stats.daylight} night={stats.night} city={stats.city} />
        </motion.div>

        <motion.div className={`card ${styles.stat}`} {...enter(0.24)}>
          <span className="label">{stats.experience}</span>
          <p className={styles.statValue}>
            {stats.experienceValue}
            <span>{stats.experienceUnit}</span>
          </p>
        </motion.div>

        <motion.div className={`card card-cream ${styles.stat}`} {...enter(0.3)}>
          <span className="label">{stats.currently}</span>
          <p className={styles.currently}>{stats.currentlyValue}</p>
        </motion.div>

        <motion.div className={`card ${styles.stat}`} {...enter(0.36)}>
          <span className="label">{stats.graduated}</span>
          <p className={styles.statValue}>
            {stats.graduatedValue}
            <span>{stats.graduatedUnit}</span>
          </p>
        </motion.div>
      </div>

      <motion.div className={`card ${styles.tools}`} {...enter(0.42)}>
        <span className={`label ${styles.toolsLabel}`}>{stats.toolsLabel}</span>
        <div className={styles.toolsTrack}>
          <div className={styles.toolsInner}>
            {[0, 1].map((copy) => (
              <ul key={copy} className={styles.toolsList} aria-hidden={copy === 1}>
                {TOOLS.map((tool, i) => (
                  <li key={tool} className={styles[`tool${i % 5}`]}>
                    {tool}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Thin info bar closing the hero */}
      <motion.div className={styles.infoBar} {...enter(0.48)}>
        <span>
          © {new Date().getFullYear()} {site.name}
        </span>
        <span className={styles.infoMiddle}>{t.footer.tagline}</span>
        {/* Profiles, reachable from the first screen */}
        <span className={styles.social}>
          {[
            { href: site.github, label: "GitHub" },
            { href: site.linkedin, label: "LinkedIn" },
            { href: site.cv[locale], label: t.contact.channels.cv },
            { href: `mailto:${site.email}`, label: t.contact.channels.email },
          ]
            .filter((link) => link.href)
            .map((link) => (
              <a
                key={link.label}
                href={link.href}
                {...(link.href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                className={styles.socialLink}
              >
                {link.label} <ArrowUpRight size={11} />
              </a>
            ))}
        </span>
      </motion.div>
    </section>
  );
}

/**
 * "Selected work" row on the About page: one link per project (number, short name, category);
 * a card glides to the hovered one. Appears as it scrolls into view.
 */
export function SelectedWork() {
  const { t } = useLanguage();
  const { projects } = t;
  const jump = useHoverGroup();

  return (
    <section className={`container ${styles.workRowSection}`}>
      <motion.nav
        className={`card ${styles.jump}`}
        aria-label={t.sections.work}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 0.9, ease }}
      >
        <span className={`label ${styles.jumpLabel}`}>{t.sections.work}</span>
        <ul className={styles.jumpList} {...jump.group}>
          {projects.items.map((project, i) => (
            <li key={project.slug} className="hover-item" {...jump.item(project.slug)}>
              {jump.highlight(project.slug, styles.jumpHighlight)}
              <TransitionLink href={`/projects/${project.slug}`} className={styles.jumpLink} data-cursor="view">
                <span className={styles.jumpIndex}>{pad(i + 1)}</span>
                <span className={styles.jumpName}>{project.short ?? project.title.split(":")[0]}</span>
                <span className={styles.jumpCategory}>{project.category}</span>
              </TransitionLink>
            </li>
          ))}
        </ul>
      </motion.nav>
    </section>
  );
}

/* ---------- Local time widget ---------- */

// Approximate sunrise / sunset in Morocco, good enough for a decorative arc.
const SUNRISE = 7 * 60;
const SUNSET = 19 * 60;

const P0 = { x: 6, y: 58 };
const P1 = { x: 100, y: -18 };
const P2 = { x: 194, y: 58 };

const lerp = (a: { x: number; y: number }, b: { x: number; y: number }, k: number) => ({
  x: a.x + (b.x - a.x) * k,
  y: a.y + (b.y - a.y) * k,
});

function LocalTime({ label, day, night, city }: { label: string; day: string; night: string; city: string }) {
  const [now, setNow] = useState<{ time: string; minutes: number } | null>(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Casablanca",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    const tick = () => {
      const time = fmt.format(new Date());
      const [h, m] = time.split(":").map(Number);
      setNow({ time, minutes: h * 60 + m });
    };
    tick();
    const id = window.setInterval(tick, 10_000);
    return () => window.clearInterval(id);
  }, []);

  const minutes = now?.minutes ?? 12 * 60;
  const isDay = minutes >= SUNRISE && minutes <= SUNSET;
  const k = isDay
    ? (minutes - SUNRISE) / (SUNSET - SUNRISE)
    : ((minutes - SUNSET + 24 * 60) % (24 * 60)) / (24 * 60 - (SUNSET - SUNRISE));

  // Split the quadratic curve at k (de Casteljau) so the coloured part ends exactly at the dot.
  const q = lerp(P0, P1, k);
  const dot = lerp(q, lerp(P1, P2, k), k);
  const color = isDay ? "var(--orange)" : "#8e9ab5";

  return (
    <>
      <div className={styles.statHead}>
        <span className="label">{label}</span>
        <span className="label">{isDay ? day : night}</span>
      </div>
      <svg viewBox="0 0 200 64" className={styles.arc} aria-hidden>
        <path
          d={`M${P0.x} ${P0.y} Q${P1.x} ${P1.y} ${P2.x} ${P2.y}`}
          fill="none"
          style={{ stroke: "var(--line-strong)" }}
          strokeWidth="1.5"
          strokeDasharray="2 4"
          strokeLinecap="round"
        />
        {now && (
          <>
            <path
              d={`M${P0.x} ${P0.y} Q${q.x} ${q.y} ${dot.x} ${dot.y}`}
              fill="none"
              stroke={color}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <circle cx={dot.x} cy={dot.y} r="7" fill={color} opacity="0.18" />
            <circle cx={dot.x} cy={dot.y} r="3.6" fill={color} />
          </>
        )}
      </svg>
      <div className={styles.timeRow}>
        <span className={styles.statValue}>{now?.time ?? "--:--"}</span>
        <span className="label">{city}</span>
      </div>
    </>
  );
}
