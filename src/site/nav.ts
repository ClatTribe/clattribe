import { existsSync } from "node:fs";
import path from "node:path";

/* The study portal, GK capsule and command centre are built separately in this repository.
   Each is linked only once its page exists, so the site never links to a 404. */
const hasPage = (route: string) =>
  existsSync(path.join(process.cwd(), "src/app", route, "page.tsx"));

export type NavLink = { href: string; label: string };

export const mainLinks: NavLink[] = [
  { href: "/courses", label: "Courses" },
  { href: "/centres", label: "Centres" },
  { href: "/practice", label: "Practice" },
  { href: "/about", label: "About" },
];

export const toolLinks: NavLink[] = [
  { href: "/portal", label: "Study portal" },
  { href: "/gk-capsule", label: "GK capsule" },
  { href: "/air1", label: "AIR 1 command centre" },
].filter((l) => hasPage(l.href));
