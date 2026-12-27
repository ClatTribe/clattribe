"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { NavLink } from "./nav";

export default function Header({ links }: { links: NavLink[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="ct-header">
      <div className="ct-wrap ct-header-row">
        <Link href="/" className="ct-logo" aria-label="CLATutor home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/clatutor-logo.svg" alt="CLATutor" width={138} height={44} />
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
        <nav id="ct-nav" className={open ? "ct-nav is-open" : "ct-nav"} aria-label="Main" onClick={() => setOpen(false)}>
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={pathname === l.href ? "page" : undefined}
            >
              {l.label}
            </Link>
          ))}
          <Link href="/counselling" className="ct-button ct-button-small">
            Book free counselling
          </Link>
        </nav>
      </div>
    </header>
  );
}
