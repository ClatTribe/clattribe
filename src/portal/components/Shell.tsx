"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MotionConfig, motion } from "framer-motion";
import { BookOpen, ChartNoAxesColumn, FileText, House, Layers, PenLine } from "lucide-react";
import Brand from "./Brand";
import { EASE } from "./Motion";

const NAV = [
  { href: "/portal", label: "Today", icon: House },
  { href: "/portal/learn", label: "Learn", icon: BookOpen },
  { href: "/portal/practice", label: "Practice", icon: PenLine },
  { href: "/portal/cards", label: "Cards", icon: Layers },
  { href: "/portal/papers", label: "Papers", icon: FileText },
  { href: "/portal/progress", label: "Progress", icon: ChartNoAxesColumn },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // A test fills the screen: no navigation to leave by accident.
  if (pathname.startsWith("/portal/test/")) return <MotionConfig reducedMotion="user">{children}</MotionConfig>;

  return (
    <MotionConfig reducedMotion="user">
      <div className="pt-shell">
        <header className="pt-top">
          <Link href="/portal" className="pt-brand" aria-label="CLATutor study portal, home">
            <Brand />
          </Link>
          <nav className="pt-nav" aria-label="Study portal">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = href === "/portal" ? pathname === href : pathname.startsWith(href);
              return (
                <Link key={href} href={href} aria-current={active ? "page" : undefined}>
                  {active && <motion.i layoutId="nav" className="pt-pill" transition={{ duration: 0.5, ease: EASE }} />}
                  <Icon size={17} aria-hidden />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </header>
        <div className="pt-main" key={pathname}>
          {children}
        </div>
        <footer className="pt-foot">
          Sample portal prepared by IPM Careers for CLATutor. Your progress is saved in this browser only.
        </footer>
      </div>
    </MotionConfig>
  );
}
