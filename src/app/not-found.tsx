import type { Metadata } from "next";
import Link from "next/link";
import { STUDY_PORTAL } from "@/site/routes";

export const metadata: Metadata = { title: { absolute: "Page not found | CLATutor" }, robots: { index: false } };

/* Styled here, because this page can appear under any section of the site and each has its own stylesheet. */
const link = { color: "#0a0a0a", fontWeight: 600, textUnderlineOffset: 4 };

export default function NotFound() {
  return (
    <div style={{ minHeight: "100vh", background: "#ffcc00", color: "#0a0a0a", display: "grid", placeContent: "center", justifyItems: "start", gap: "1.25rem", padding: "2rem 1.25rem" }}>
      {/* The old site's contact button shows on unknown addresses, with a number that is not CLATutor's. */}
      <style>{"[data-old-contact] { display: none; }"}</style>
      <Link href="/">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/clatutor-logo-on-yellow.svg" alt="CLATutor home" width={176} height={56} />
      </Link>
      <h1 style={{ fontSize: "clamp(2rem, 7vw, 3.5rem)", fontWeight: 800, lineHeight: 1.05, margin: 0 }}>This page is not here.</h1>
      <p style={{ margin: 0, maxWidth: "34ch", fontSize: "1.125rem", lineHeight: 1.6 }}>The link may be old, or the address may have a typing mistake.</p>
      <Link href="/" style={{ background: "#0a0a0a", color: "#fff", borderRadius: 999, padding: "0.8rem 1.6rem", fontWeight: 600, textDecoration: "none" }}>Go to the home page</Link>
      <p style={{ margin: 0, display: "flex", flexWrap: "wrap", gap: "0.5rem 1.5rem" }}>
        <Link href="/courses" style={link}>Courses</Link>
        <a href={STUDY_PORTAL} style={link}>Study portal</a>
        <Link href="/counselling" style={link}>Free counselling</Link>
      </p>
    </div>
  );
}
