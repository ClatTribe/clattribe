/* The pages that belong to CLATutor. Everything else is the old CLAT Tribe site. */
const CLATUTOR_ROUTES = ["/courses", "/centres", "/practice", "/magazine", "/about", "/counselling", "/privacy", "/var2", "/portal", "/gk-capsule", "/air1"];

/* The students' portal: its own app in study-portal/, shown at this address by next.config.ts. */
export const STUDY_PORTAL = "/study-portal";

export const isUnder = (pathname: string, route: string) => pathname === route || pathname.startsWith(`${route}/`);

export const isClatutorPage = (pathname: string | null) =>
  pathname === "/" || (!!pathname && CLATUTOR_ROUTES.some((route) => isUnder(pathname, route)));
