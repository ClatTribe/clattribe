import Link from "next/link";
import { centres, site, whatsappLink } from "./data";
import type { NavLink } from "./nav";
import SiteLink from "./SiteLink";

export default function Footer({ links }: { links: NavLink[] }) {
  return (
    <footer className="ct-footer ct-dark">
      <div className="ct-wrap ct-footer-grid">
        <div>
          <Link href="/" className="ct-footer-logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/clatutor-logo-on-black.svg" alt="CLATutor home" width={176} height={56} />
          </Link>
          <p>A MindTree Education initiative, teaching in Bangalore since 2008.</p>
        </div>
        <nav aria-label="Footer">
          <h2>Explore</h2>
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <SiteLink href={l.href}>{l.label}</SiteLink>
              </li>
            ))}
            <li>
              <Link href="/counselling">Free counselling</Link>
            </li>
            <li>
              <Link href="/privacy">Privacy policy</Link>
            </li>
          </ul>
        </nav>
        <div>
          <h2>Centres</h2>
          <ul>
            {centres.map((c) => (
              <li key={c.name}>
                <a href={c.map}>{c.name}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>Contact</h2>
          <ul>
            <li><a href={`tel:+91${site.phone}`}>{site.phoneDisplay}</a></li>
            <li><a href={whatsappLink("Hello CLATutor")}>WhatsApp</a></li>
            <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
            <li><a href={site.instagram}>Instagram</a></li>
            <li><a href={site.youtube}>YouTube</a></li>
            <li><a href={site.app}>Android app</a></li>
          </ul>
        </div>
      </div>
      <div className="ct-wrap ct-footer-note">
        <p>
          Sample website prepared for CLATutor by IPM Careers. The official site is{" "}
          <a href={site.official}>clatutor.com</a>.
        </p>
      </div>
    </footer>
  );
}
