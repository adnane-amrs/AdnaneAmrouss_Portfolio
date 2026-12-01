import Image from "next/image";
import type { Logo } from "@/content";
import styles from "./OrgLogo.module.css";

/** Company or school logo in a white circle (initials until a logo file is set). */
/** `eager`: load the image straight away (for logos that appear on hover, so they are ready). */
export function OrgLogo({ logo, fallback, size = 44, eager = false }: { logo?: Logo; fallback: string; size?: number; eager?: boolean }) {
  return (
    <span className={styles.logo} style={{ width: size, height: size }} aria-hidden>
      {logo?.src ? (
        <Image
          src={logo.src}
          alt=""
          fill
          sizes={`${size * 2}px`}
          loading={eager ? "eager" : undefined}
          className={logo.fit === "cover" ? styles.cover : styles.contain}
        />
      ) : (
        <span className={styles.initials}>{logo?.initials ?? fallback.slice(0, 2)}</span>
      )}
    </span>
  );
}
