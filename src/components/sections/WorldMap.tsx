"use client";

import { animate, motion, useInView, useMotionValue, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useLanguage } from "@/providers/LanguageProvider";
import type { WorldCity } from "@/content/types";
import { Reveal } from "@/components/ui/Reveal";
import { Minus, Plus, Reset } from "@/components/ui/Icons";
import styles from "./WorldMap.module.css";

// Size of the drawing in public/world.svg; every position below is in its coordinates
const W = 1120;
const H = 540;
const HOME = { x: 496.1, y: 172 }; // Tangier
const HOME_ZONE = "Africa/Casablanca";
const PILL = { x: 348, y: 222 }; // over the Atlantic, clear of the routes
const ZOOM_STEP = 1.7;
const ZOOM_MAX = ZOOM_STEP ** 3;
const MARGIN = 0.16; // how far past its edges the map can be dragged (part of the card's size)

type Side = "left" | "right" | "top" | "bottom";

/** Where the routes go, and on which side of its dot each city's name sits.
    `bend`: how much the route curves (negative: downwards). */
const CITIES: { id: WorldCity; x: number; y: number; side: Side; zone: string; bend?: number }[] = [
  { id: "london", x: 517, y: 110.5, side: "top", zone: "Europe/London" },
  { id: "paris", x: 523.9, y: 120.6, side: "right", zone: "Europe/Paris" },
  { id: "newYork", x: 282.8, y: 152.4, side: "bottom", zone: "America/New_York" },
  { id: "dubai", x: 696.8, y: 214, side: "bottom", zone: "Asia/Dubai" },
  { id: "saoPaulo", x: 358.2, y: 407, side: "bottom", zone: "America/Sao_Paulo" },
  { id: "sanFrancisco", x: 125.5, y: 163.9, side: "bottom", zone: "America/Los_Angeles" },
  { id: "capeTown", x: 573.8, y: 448.5, side: "bottom", zone: "Africa/Johannesburg" },
  { id: "singapore", x: 867.1, y: 308.6, side: "bottom", zone: "Asia/Singapore" },
  { id: "tokyo", x: 962.9, y: 172.2, side: "right", zone: "Asia/Tokyo" },
  { id: "sydney", x: 1002.7, y: 448.5, side: "bottom", zone: "Australia/Sydney", bend: -0.1 },
];

/** A curve between two points that bends upwards, more when they are far apart */
function route(from: { x: number; y: number }, to: { x: number; y: number }, bend = 0.2) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const up = dx >= 0 ? 1 : -1;
  const cx = (from.x + to.x) / 2 + dy * bend * up;
  const cy = (from.y + to.y) / 2 - dx * bend * up;
  return `M${from.x} ${from.y}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${to.x} ${to.y}`;
}

const at = ({ x, y }: { x: number; y: number }): CSSProperties => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` });

/** Local time in a city, and how far it is from the time in Morocco when it differs: "23:21 · +8 h" */
function localTime(zone: string) {
  const now = new Date();
  const clock = (timeZone: string) => Date.parse(now.toLocaleString("en-US", { timeZone }));
  const hours = Math.round(((clock(zone) - clock(HOME_ZONE)) / 3_600_000) * 2) / 2;
  const time = now.toLocaleTimeString("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit" });
  if (hours === 0) return time;
  return `${time} · ${hours < 0 ? "−" : "+"}${Math.abs(hours)} h`;
}

/**
 * Where I work: a world map with Morocco in lime and dotted routes from Tangier to cities around the
 * world. The routes draw themselves when the map scrolls into view, then small lights travel along
 * them. With reduced motion everything is simply there.
 *
 * The map can be explored: drag to move it, the buttons zoom in and out, and pointing at a city (or
 * tapping it) lights up its route and shows the local time there. On touch screens a sideways drag
 * moves the map and a vertical one still scrolls the page, until the visitor zooms in.
 */
export function WorldMap() {
  const { t } = useLanguage();
  const { world } = t.about;
  const frameRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const drawn = useInView(frameRef, { once: true, amount: 0.35 });
  const visible = useInView(frameRef);
  const [before, accent] = world.title;

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);
  const [zoom, setZoom] = useState(1);
  const [moved, setMoved] = useState(false);
  const [mouse, setMouse] = useState(false);
  const [limits, setLimits] = useState({ left: 0, right: 0, top: 0, bottom: 0 });
  const [hovered, setHovered] = useState<WorldCity | null>(null);
  const [picked, setPicked] = useState<WorldCity | null>(null);
  const dragged = useRef(false); // a drag that ends on a city is not a tap
  const active = hovered ?? picked;

  /** How far the map can move at a given zoom: to its edges and a little past them */
  const limitsAt = useCallback((z: number) => {
    const frame = frameRef.current;
    const layer = layerRef.current;
    if (!frame || !layer) return { left: 0, right: 0, top: 0, bottom: 0 };
    const sideways = frame.clientWidth * MARGIN;
    const upright = frame.clientHeight * MARGIN;
    return {
      left: frame.clientWidth - layer.offsetWidth * z - layer.offsetLeft - sideways,
      right: -layer.offsetLeft + sideways,
      top: frame.clientHeight - layer.offsetHeight * z - upright,
      bottom: upright,
    };
  }, []);

  const moveTo = useCallback(
    (nextX: number, nextY: number, z: number) => {
      const l = limitsAt(z);
      const transition = reduce ? { duration: 0 } : { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const };
      animate(x, Math.min(l.right, Math.max(l.left, nextX)), transition);
      animate(y, Math.min(l.bottom, Math.max(l.top, nextY)), transition);
      animate(scale, z, transition);
      setZoom(z);
      setMoved(z !== 1 || nextX !== 0 || nextY !== 0);
      setLimits(l);
    },
    [limitsAt, reduce, scale, x, y],
  );

  /** Bring a point of the drawing to the middle of the card */
  const centreOn = (point: { x: number; y: number }, z: number) => {
    const frame = frameRef.current;
    const layer = layerRef.current;
    if (!frame || !layer) return;
    moveTo(
      frame.clientWidth / 2 - layer.offsetLeft - (point.x / W) * layer.offsetWidth * z,
      frame.clientHeight / 2 - (point.y / H) * layer.offsetHeight * z,
      z,
    );
  };

  const zoomTo = (z: number) => {
    const frame = frameRef.current;
    const layer = layerRef.current;
    if (!frame || !layer) return;
    if (z <= 1.01) return moveTo(0, 0, 1);
    // From the full map, go to the chosen city or Morocco; after that, keep the middle where it is
    if (zoom === 1) return centreOn(CITIES.find((c) => c.id === picked) ?? HOME, z);
    const midX = frame.clientWidth / 2 - layer.offsetLeft;
    const midY = frame.clientHeight / 2;
    moveTo(midX - ((midX - x.get()) * z) / zoom, midY - ((midY - y.get()) * z) / zoom, z);
  };

  // The card changes size (window, phone rotation): start again from the full map
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    let width = 0;
    const sizes = new ResizeObserver(() => {
      if (frame.clientWidth === width) return;
      width = frame.clientWidth;
      [x, y].forEach((v) => v.jump(0));
      scale.jump(1);
      setZoom(1);
      setMoved(false);
      setLimits(limitsAt(1));
    });
    sizes.observe(frame);
    return () => sizes.disconnect();
  }, [limitsAt, scale, x, y]);

  useEffect(() => setMouse(window.matchMedia("(hover: hover) and (pointer: fine)").matches), []);

  const pick = (city: (typeof CITIES)[number]) => {
    const on = city.id !== picked;
    setPicked(on ? city.id : null);
    // Bring it to the middle when part of the map is outside the card
    const cropped = (layerRef.current?.offsetWidth ?? 0) * zoom > (frameRef.current?.clientWidth ?? 0) + 1;
    if (on && cropped) centreOn(city, zoom);
  };

  return (
    <section id="world" className="container section" onKeyDown={(e) => e.key === "Escape" && setPicked(null)}>
      <Reveal className="section-head">
        <h2>
          {before} <em className={styles.accent}>{accent}</em>
        </h2>
        <p>{world.text}</p>
      </Reveal>

      <Reveal className={`card ${styles.card}`}>
        <div
          ref={frameRef}
          className={styles.frame}
          role="group"
          aria-label={world.alt}
          // A tap on the empty map lets go of the chosen city
          onClick={() => !dragged.current && setPicked(null)}
        >
          <motion.div
            ref={layerRef}
            className={styles.map}
            style={{ x, y, scale, "--z": scale } as never}
            data-rest={zoom === 1 || undefined}
            drag={zoom > 1 || mouse ? true : "x"}
            dragConstraints={limits}
            dragElastic={0.08}
            dragTransition={{ bounceStiffness: 400, bounceDamping: 40, power: reduce ? 0 : 0.25, timeConstant: 180 }}
            onPointerDown={() => (dragged.current = false)}
            onDragStart={() => {
              dragged.current = true;
              setMoved(true);
            }}
          >
            <svg viewBox={`0 0 ${W} ${H}`} className={styles.svg} data-focus={active ? "" : undefined} aria-hidden>
              <use href="/world.svg#land" className={styles.land} />
              <use href="/world.svg#borders" className={styles.borders} />
              <use href="/world.svg#morocco" className={styles.morocco} />

              {/* From the label to Tangier */}
              <path d={route(PILL, HOME, 0.16)} className={styles.link} />

              {CITIES.map((city, i) => {
                const d = route(HOME, city, city.bend);
                const delay = 0.3 + i * 0.12;
                return (
                  <g key={city.id} className={styles.trip} data-active={city.id === active || undefined}>
                    {/* The dotted route is uncovered by a solid line that draws itself in the mask */}
                    <mask id={`route-${city.id}`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
                      <motion.path
                        d={d}
                        fill="none"
                        stroke="#fff"
                        strokeWidth="8"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: drawn || reduce ? 1 : 0 }}
                        transition={reduce ? { duration: 0 } : { duration: 1.3, delay, ease: [0.4, 0, 0.2, 1] }}
                      />
                    </mask>
                    <path d={d} className={styles.route} mask={`url(#route-${city.id})`} />
                    <motion.circle
                      cx={city.x}
                      cy={city.y}
                      className={styles.dot}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: drawn || reduce ? 1 : 0 }}
                      transition={reduce ? { duration: 0 } : { duration: 0.4, delay: delay + 1.1 }}
                    />
                    {/* A light that travels along the route, now and then */}
                    {drawn && visible && !reduce && (
                      <circle className={styles.light} opacity="0">
                        <animateMotion dur="6s" begin={`${2.4 + i * 0.7}s`} repeatCount="indefinite" path={d} keyPoints="0;1;1" keyTimes="0;0.45;1" calcMode="linear" />
                        <animate attributeName="opacity" dur="6s" begin={`${2.4 + i * 0.7}s`} repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;0.05;0.4;0.45;1" />
                      </circle>
                    )}
                  </g>
                );
              })}

              <circle cx={HOME.x} cy={HOME.y} className={styles.home} />
            </svg>

            {/* Names are text on top of the drawing, so they keep their size at every zoom */}
            <span className={styles.spot} style={at(PILL)}>
              <span className={styles.pill}>{world.home}</span>
            </span>
            {CITIES.map((city) => (
              <span key={city.id} className={styles.spot} style={at(city)} data-active={city.id === active || undefined}>
                <button
                  type="button"
                  className={styles.city}
                  data-side={city.side}
                  aria-pressed={city.id === picked}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(city.id)}
                  onPointerLeave={() => setHovered(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!dragged.current) pick(city);
                  }}
                >
                  <span className={styles.name}>
                    {world.cities[city.id]}
                    {city.id === active && <span className={styles.time}>{localTime(city.zone)}</span>}
                  </span>
                </button>
              </span>
            ))}
          </motion.div>
        </div>

        <div className={styles.bar}>
          <p className={styles.hint}>{world.hint}</p>
          <div className={styles.controls}>
            <button type="button" className={`icon-dot ${styles.control}`} aria-label={world.reset} disabled={!moved} onClick={() => zoomTo(1)}>
              <Reset />
            </button>
            <button type="button" className={`icon-dot ${styles.control}`} aria-label={world.zoomOut} disabled={zoom === 1} onClick={() => zoomTo(zoom / ZOOM_STEP)}>
              <Minus />
            </button>
            <button type="button" className={`icon-dot ${styles.control}`} aria-label={world.zoomIn} disabled={zoom >= ZOOM_MAX - 0.01} onClick={() => zoomTo(zoom * ZOOM_STEP)}>
              <Plus />
            </button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
