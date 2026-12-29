import Link from "next/link";
import type { ComponentProps } from "react";
import { STUDY_PORTAL, isUnder } from "./routes";

/** A link inside the website. The study portal is an app of its own, so it needs a full page load. */
export default function SiteLink({ href, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  if (isUnder(href, STUDY_PORTAL)) return <a href={href} {...rest} />;
  return <Link href={href} {...rest} />;
}
