/* The pages that belong to CLATutor. Everything else is the old CLAT Tribe site. */
const CLATUTOR_ROUTES = ["/courses", "/centres", "/practice", "/magazine", "/about", "/counselling", "/privacy", "/var2", "/portal", "/gk-capsule", "/air1"];

export const isUnder = (pathname: string, route: string) => pathname === route || pathname.startsWith(`${route}/`);

export const isClatutorPage = (pathname: string | null) =>
  pathname === "/" || (!!pathname && CLATUTOR_ROUTES.some((route) => isUnder(pathname, route)));
