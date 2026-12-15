/**
 * The site's icons, all from Phosphor Icons (https://phosphoricons.com). Components import them from
 * here by role (e.g. `Layers` for the Skills page), so swapping a glyph happens in one place.
 * The `/ssr` entry works in both server and client components.
 */
import {
  ArrowLeft as PhArrowLeft,
  ArrowRight as PhArrowRight,
  ArrowUpRight as PhArrowUpRight,
  ArrowsIn,
  Briefcase as PhBriefcase,
  Check as PhCheck,
  DownloadSimple,
  EnvelopeSimple,
  GithubLogo,
  House,
  MapPin as PhMapPin,
  Minus as PhMinus,
  Phone as PhPhone,
  Plus as PhPlus,
  SquaresFour,
  Stack,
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

/* ---------- World map ---------- */
export const Plus = icon(PhPlus, 16);
export const Minus = icon(PhMinus, 16);
export const Reset = icon(ArrowsIn, 16);

/* ---------- Contact & misc ---------- */
export const MapPin = icon(PhMapPin, 12);
export const Github = icon(GithubLogo, 14);
export const Mail = icon(EnvelopeSimple, 15);
export const Phone = icon(PhPhone, 15);
