"use client";

import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { useLanguage } from "@/providers/LanguageProvider";
import type { WorldCity } from "@/content/types";
import { Reveal } from "@/components/ui/Reveal";
import { MapPin, Minus, Plus } from "@/components/ui/Icons";
import styles from "./WorldMap.module.css";

// Size of the drawing in public/world.svg; every position below is in its coordinates
const W = 1120;
const H = 540;
const HOME = { x: 496.1, y: 172 }; // Tangier
const ZOOM_STEP = 1.7;
const ZOOM_MAX = ZOOM_STEP ** 3;
const ZOOM_DOUBLE = ZOOM_STEP ** 2; // what a double click zooms to
const MARGIN = 0.16; // how far past its edges the map can be dragged (part of the card's size)
const ease = [0.22, 1, 0.36, 1] as const;

type Side = "left" | "right" | "top" | "bottom";

/** Where the routes go. `side`: where the name sits next to its dot. `bend`: how much the route
    curves (negative: downwards). */
const CITIES: { id: WorldCity; x: number; y: number; side: Side; bend?: number }[] = [
  { id: "paris", x: 523.9, y: 120.6, side: "right" },
  { id: "capeTown", x: 573.8, y: 448.5, side: "bottom" },
  { id: "dubai", x: 696.8, y: 214, side: "bottom" },
  { id: "singapore", x: 867.1, y: 308.6, side: "bottom" },
  { id: "tokyo", x: 962.9, y: 172.2, side: "right" },
  { id: "sydney", x: 1002.7, y: 448.5, side: "bottom", bend: -0.1 },
  { id: "sanFrancisco", x: 125.5, y: 163.9, side: "bottom" },
  { id: "newYork", x: 282.8, y: 152.4, side: "left" },
  { id: "saoPaulo", x: 358.2, y: 407, side: "bottom", bend: -0.2 },
  { id: "london", x: 517, y: 110.5, side: "top" },
];

/** A curve from Tangier to a city that bends upwards, more when the city is far */
function route(to: { x: number; y: number }, bend = 0.2) {
  const dx = to.x - HOME.x;
  const dy = to.y - HOME.y;
  const up = dx >= 0 ? 1 : -1;
  const cx = (HOME.x + to.x) / 2 + dy * bend * up;
  const cy = (HOME.y + to.y) / 2 - dx * bend * up;
  return `M${HOME.x} ${HOME.y}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${to.x} ${to.y}`;
}

const at = ({ x, y }: { x: number; y: number }): CSSProperties => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` });

/**
 * A card of the Contact page: a map of the world with Morocco in lime and a thin route from Tangier to each city.
 * Pointing at a city (or tapping it) draws its route in the accent colour.
 *
 * The map moves with a drag. Two clicks (or taps) zoom in on that spot and two more zoom back out;
 * the two buttons zoom step by step. On touch screens a sideways drag moves it
 * and a vertical one still scrolls the page, until the visitor zooms in.
 */
export function WorldMap() {
  const { world } = useLanguage().t;
  const frameRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const [hovered, setHovered] = useState<WorldCity | null>(null);
  const [picked, setPicked] = useState<WorldCity | null>(null);
  const active = CITIES.find((c) => c.id === (hovered ?? picked));

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);
  const [zoom, setZoom] = useState(1);
  const [moved, setMoved] = useState(false);
  const [mouse, setMouse] = useState(false);
  const [limits, setLimits] = useState({ left: 0, right: 0, top: 0, bottom: 0 });
  const dragged = useRef(false); // a drag that ends on a city is not a tap
  const lastTap = useRef({ time: 0, x: 0, y: 0 });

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
      top: frame.clientHeight - layer.offsetHeight * z - layer.offsetTop - upright,
      bottom: upright,
    };
  }, []);

  const moveTo = useCallback(
    (nextX: number, nextY: number, z: number) => {
      const l = limitsAt(z);
      const transition = reduce ? { duration: 0 } : { duration: 0.6, ease };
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
      // The whole height already shows before any zoom: only move sideways then
      z === 1 ? 0 : frame.clientHeight / 2 - layer.offsetTop - (point.y / H) * layer.offsetHeight * z,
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
    const midY = frame.clientHeight / 2 - layer.offsetTop;
    moveTo(midX - ((midX - x.get()) * z) / zoom, midY - ((midY - y.get()) * z) / zoom, z);
  };

  const pick = (city: (typeof CITIES)[number]) => {
    const on = city.id !== picked;
    setPicked(on ? city.id : null);
    // Bring it to the middle when part of the map is outside the card
    const cropped = (layerRef.current?.offsetWidth ?? 0) * zoom > (frameRef.current?.clientWidth ?? 0) + 1;
    if (on && cropped) centreOn(city, zoom);
  };

  /** Two clicks or taps on the same spot: zoom in on it, or back out to the full map. Counted here
      because phones don't all send a double-click event. */
  const onTap = (e: MouseEvent) => {
    const frame = frameRef.current;
    const layer = layerRef.current;
    if (!frame || !layer || e.detail === 0 || dragged.current) return;
    const last = lastTap.current;
    const twice = e.timeStamp - last.time < 400 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 30;
    lastTap.current = { time: twice ? 0 : e.timeStamp, x: e.clientX, y: e.clientY };
    if (!twice) return;
    if (zoom > 1) return moveTo(0, 0, 1);
    const box = frame.getBoundingClientRect();
    const tapX = e.clientX - box.left - layer.offsetLeft;
    const tapY = e.clientY - box.top - layer.offsetTop;
    const ratio = ZOOM_DOUBLE / scale.get();
    moveTo(tapX - (tapX - x.get()) * ratio, tapY - (tapY - y.get()) * ratio, ZOOM_DOUBLE);
  };

  useEffect(() => setMouse(window.matchMedia("(hover: hover) and (pointer: fine)").matches), []);

  // The card changes size (window, phone rotation): start again from the full map
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    let size = "";
    const sizes = new ResizeObserver(() => {
      const next = `${frame.clientWidth}x${frame.clientHeight}`;
      if (next === size) return;
      size = next;
      [x, y].forEach((v) => v.jump(0));
      scale.jump(1);
      setZoom(1);
      setMoved(false);
      setLimits(limitsAt(1));
    });
    sizes.observe(frame);
    return () => sizes.disconnect();
  }, [limitsAt, scale, x, y]);

  return (
    <Reveal delay={0.2} viewport={{ once: true }} className={`card ${styles.card}`}>
      <div ref={frameRef} className={styles.frame} onClick={onTap} role="group" aria-label={world.alt}>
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
          <svg viewBox={`0 0 ${W} ${H}`} className={styles.svg} aria-hidden>
            <use href="/world.svg#land" className={styles.land} />
            <use href="/world.svg#borders" className={styles.borders} />
            <use href="/world.svg#morocco" className={styles.morocco} />
            {CITIES.map((c) => (
              <path key={c.id} d={route(c, c.bend)} className={styles.route} />
            ))}
            {/* The chosen route draws itself over its grey line */}
            {active && (
              <motion.path
                key={active.id}
                d={route(active, active.bend)}
                className={styles.routeOn}
                initial={{ pathLength: reduce ? 1 : 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: reduce ? 0 : 0.7, ease }}
              />
            )}
            {CITIES.map((c) => (
              <circle key={c.id} cx={c.x} cy={c.y} className={styles.dot} data-active={c === active || undefined} />
            ))}
            <circle cx={HOME.x} cy={HOME.y} className={styles.home} />
          </svg>
          {/* Names are text on top of the drawing, so they keep their size at every zoom */}
          <span className={styles.spot} style={at(HOME)}>
            <span className={styles.chip}>
              <MapPin /> {world.home}
            </span>
          </span>
          {CITIES.map((c) => (
            <span key={c.id} className={styles.spot} style={at(c)}>
              <button
                type="button"
                className={styles.city}
                data-side={c.side}
                aria-pressed={c.id === picked}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(c.id)}
                onPointerLeave={() => setHovered(null)}
                // detail 0: chosen with the keyboard, which no drag can come before
                onClick={(e) => (e.detail === 0 || !dragged.current) && pick(c)}
              >
                <span className={styles.name}>{world.cities[c.id]}</span>
              </button>
            </span>
          ))}
        </motion.div>
      </div>
      <div className={styles.controls}>
        <button type="button" className={styles.round} aria-label={world.zoomOut} disabled={!moved} onClick={() => zoomTo(zoom / ZOOM_STEP)}>
          <Minus size={15} />
        </button>
        <button type="button" className={styles.round} aria-label={world.zoomIn} disabled={zoom >= ZOOM_MAX - 0.01} onClick={() => zoomTo(zoom * ZOOM_STEP)}>
          <Plus size={15} />
        </button>
      </div>
    </Reveal>
  );
}
