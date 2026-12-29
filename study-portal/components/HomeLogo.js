import { HOME_URL } from "@/lib/brand";

// The CLATutor logo as a link to the website's home page. An ordinary <a>, not next/link:
// the home page is outside this portal's own address, and next/link would add /study-portal to it.
// Do not use it on a running timed test, where one wrong tap would throw the student out.
export default function HomeLogo({ children, className, style }) {
  return (
    <a href={HOME_URL} aria-label="CLATutor home page" title="CLATutor home page" className={className} style={{ cursor: "pointer", ...style }}>
      {children}
    </a>
  );
}
