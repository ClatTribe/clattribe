import { existsSync } from "node:fs";
import path from "node:path";
import { STUDY_PORTAL } from "./routes";

/* The GK capsule and command centre are built separately in this repository.
   Each is linked only once its page exists, so the site never links to a 404. */
const hasPage = (route: string) =>
  existsSync(path.join(process.cwd(), "src/app", route, "page.tsx"));

/* `short` is for the one-line menu, where every link has to fit. */
export type NavLink = { href: string; label: string; short?: string };

export const mainLinks: NavLink[] = [
  { href: "/courses", label: "Courses" },
  { href: "/centres", label: "Centres" },
  { href: "/practice", label: "Practice" },
  { href: "/magazine", label: "Magazine" },
  { href: "/about", label: "About" },
];

export const toolLinks: NavLink[] = [
  { href: STUDY_PORTAL, label: "Study portal" },
  { href: "/gk-capsule", label: "GK capsule" },
  { href: "/air1", label: "AIR 1 command centre", short: "AIR 1" },
].filter((l) => l.href === STUDY_PORTAL || hasPage(l.href));
