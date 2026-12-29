"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { NavLink } from "./nav";
import SiteLink from "./SiteLink";

export default function Header({ links }: { links: NavLink[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 24);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`ct-header${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}>
      <div className="ct-wrap ct-header-row">
        <Link href="/" className="ct-logo" aria-label="CLATutor home" onClick={() => setOpen(false)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/clatutor-logo.svg" alt="CLATutor" width={138} height={44} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/clatutor-logo-on-yellow.svg" alt="" className="ct-logo-on-yellow" width={138} height={44} />
        </Link>
        <button
          type="button"
          className="ct-menu-button"
          aria-expanded={open}
          aria-controls="ct-nav"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
        </button>
        <nav id="ct-nav" className="ct-nav" aria-label="Main" onClick={() => setOpen(false)}>
          {links.map((l) => (
            <SiteLink key={l.href} href={l.href} aria-current={pathname === l.href ? "page" : undefined}>
              {l.short ? <><span className="ct-nav-short">{l.short}</span><span className="ct-nav-full">{l.label}</span></> : l.label}
            </SiteLink>
          ))}
          <Link href="/counselling" className="ct-button ct-button-small">Book free counselling</Link>
        </nav>
      </div>
    </header>
  );
}
