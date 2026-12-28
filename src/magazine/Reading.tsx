"use client";
import { motion, useScroll } from "framer-motion";
import { useEffect, useState } from "react";
import type { Heading } from "./articles";

/** A thin line under the header that fills as you read. */
export function Progress() {
  const { scrollYProgress } = useScroll();
  return <motion.div className="mg-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />;
}

/** The list of sections, with the one being read marked. */
export function Contents({ headings }: { headings: Heading[] }) {
  const [at, setAt] = useState("");
  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setAt(e.target.id)),
      { rootMargin: "-15% 0px -70% 0px" },
    );
    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) seen.observe(el);
    });
    return () => seen.disconnect();
  }, [headings]);
  return (
    <nav className="mg-contents" aria-label="In this article">
      <h2>In this article</h2>
      <ol>
        {headings.map((h) => (
          <li key={h.id}><a href={`#${h.id}`} aria-current={at === h.id ? "true" : undefined}>{h.text}</a></li>
        ))}
      </ol>
    </nav>
  );
}

export function Share({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const here = () => location.origin + location.pathname;
  async function copy() {
    try {
      await navigator.clipboard.writeText(here());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link", here());
    }
  }
  return (
    <div className="mg-share">
      <button type="button" className="ct-button ct-button-small" onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`${title}\n${here()}`)}`, "_blank", "noopener")}>
        Share on WhatsApp
      </button>
      <button type="button" className="ct-button ct-button-small ct-button-line" onClick={copy} aria-live="polite">{copied ? "Link copied" : "Copy link"}</button>
    </div>
  );
}
