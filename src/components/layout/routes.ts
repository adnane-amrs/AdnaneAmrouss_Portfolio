/**
 * The site's pages. Navigation items keep their ids (the labels live in the content files under
 * `nav`); this maps each id to its page so the top bar, the menu and the footer all agree.
 */
export const ROUTES: Record<string, string> = {
  top: "/",
  about: "/about",
  projects: "/work",
  experience: "/experience",
  skills: "/skills",
  contact: "/contact",
};

/** Which navigation item a page belongs to (project pages count as Work). */
export function navIdFor(pathname: string): string {
  if (pathname.startsWith("/projects/")) return "projects";
  const found = Object.entries(ROUTES).find(([, path]) => path !== "/" && (pathname === path || pathname.startsWith(`${path}/`)));
  return found ? found[0] : "top";
}

/** Position of a page in the menu, as "01", "02"... (used by the page header line) */
export function pageNumber(id: string): string {
  return String(Object.keys(ROUTES).indexOf(id) + 1).padStart(2, "0");
}
