/**
 * Open / close timing shared by the expanding rows (Experience, Skills), so they feel the same:
 * an unhurried, even curve (no sudden start), a little quicker on the way closed.
 */

/** Gentle ease-in-out: starts softly, glides, settles softly */
export const SMOOTH = [0.45, 0, 0.2, 1] as const;

/** Seconds for the panel to unfold and to fold away */
export const OPEN_S = 0.75;
export const CLOSE_S = 0.55;

/** Props for the motion element that wraps a row's details (height animates to its content) */
export function panelMotion(reduce: boolean | null) {
  if (reduce) {
    return { initial: { height: 0, opacity: 0 }, animate: { height: "auto", opacity: 1 }, exit: { height: 0, opacity: 0 }, transition: { duration: 0 } };
  }
  return {
    initial: { height: 0, opacity: 0 },
    animate: {
      height: "auto",
      opacity: 1,
      transition: { height: { duration: OPEN_S, ease: SMOOTH }, opacity: { duration: 0.5, delay: 0.1, ease: "easeOut" } },
    },
    exit: {
      height: 0,
      opacity: 0,
      transition: { height: { duration: CLOSE_S, ease: SMOOTH }, opacity: { duration: 0.3, ease: "easeIn" } },
    },
  } as const;
}

/** Content inside the panel rises in after the panel has started to open (`order` staggers blocks) */
export function contentMotion(reduce: boolean | null, order = 0) {
  return {
    initial: { opacity: 0, y: reduce ? 0 : 12 },
    animate: { opacity: 1, y: 0 },
    transition: reduce ? { duration: 0 } : { duration: 0.6, delay: 0.22 + order * 0.09, ease: [0.22, 1, 0.36, 1] as const },
  };
}
