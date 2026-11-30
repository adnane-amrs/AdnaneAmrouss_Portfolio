/**
 * The site's icons, all from Phosphor Icons (https://phosphoricons.com). Components import them from
 * here by role (e.g. `Workflow` for data pipelines), so swapping a glyph happens in one place.
 * The `/ssr` entry works in both server and client components.
 */
import {
  ArrowLeft as PhArrowLeft,
  ArrowRight as PhArrowRight,
  ArrowUpRight as PhArrowUpRight,
  Briefcase as PhBriefcase,
  CaretDown,
  ChartBar,
  ChartLineUp,
  Check as PhCheck,
  Cloud as PhCloud,
  Code as PhCode,
  DownloadSimple,
  EnvelopeSimple,
  GithubLogo,
  Graph,
  House,
  MapPin as PhMapPin,
  Phone as PhPhone,
  RocketLaunch,
  SquaresFour,
  Stack,
  Target as PhTarget,
  TreeStructure,
  User as PhUser,
  WarningCircle,
  X,
} from "@phosphor-icons/react/ssr";
import type { IconProps as PhIconProps } from "@phosphor-icons/react";
import type { ComponentType } from "react";

type IconProps = { size?: number; className?: string };

/** Wraps a Phosphor icon with the site's defaults: regular weight, decorative (aria-hidden). */
function icon(Glyph: ComponentType<PhIconProps>, defaultSize: number, weight: PhIconProps["weight"] = "regular") {
  function SiteIcon({ size = defaultSize, className }: IconProps) {
    return <Glyph size={size} weight={weight} className={className} aria-hidden />;
  }
  return SiteIcon;
}

/* ---------- Arrows & controls ---------- */
export const ArrowUpRight = icon(PhArrowUpRight, 14);
export const ArrowRight = icon(PhArrowRight, 14);
export const ArrowLeft = icon(PhArrowLeft, 14);
export const ChevronDown = icon(CaretDown, 16);
export const Check = icon(PhCheck, 12, "bold");
export const Close = icon(X, 16);
export const Warning = icon(WarningCircle, 14, "bold"); // form errors

/* ---------- Top menu ---------- */
export const Home = icon(House, 17);
export const Grid = icon(SquaresFour, 17);
export const User = icon(PhUser, 17);
export const Briefcase = icon(PhBriefcase, 17);
export const Layers = icon(Stack, 17);
export const Download = icon(DownloadSimple, 16);

/* ---------- Skills & principles ---------- */
export const Workflow = icon(TreeStructure, 15); // data pipelines
export const LineChart = icon(ChartLineUp, 15); // data science
export const Sparkle = icon(Graph, 15); // machine learning: connected nodes, not a sparkle
export const Code = icon(PhCode, 15); // software engineering
export const Cloud = icon(PhCloud, 15); // cloud & MLOps
export const Dashboard = icon(ChartBar, 15); // BI & analytics
export const Target = icon(PhTarget, 15); // measured, not guessed
export const Rocket = icon(RocketLaunch, 15); // built for production

/* ---------- Contact & misc ---------- */
export const MapPin = icon(PhMapPin, 12);
export const Github = icon(GithubLogo, 14);
export const Mail = icon(EnvelopeSimple, 15);
export const Phone = icon(PhPhone, 15);

/** Text glyph used by the decorative sticker (not an icon). */
export function Chevrons({ className = "" }: { className?: string }) {
  return (
    <span className={className} aria-hidden style={{ letterSpacing: "0.25em", fontSize: 13 }}>
      &gt;&gt;&gt;
    </span>
  );
}
