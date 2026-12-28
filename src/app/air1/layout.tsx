import type { Metadata, Viewport } from "next";
import { sharing } from "@/site/share";
import { rootClass } from "./fonts";
import "./air1.css";

const description =
  "Check which National Law Universities your CLAT rank can reach, track law entrance forms and dates, plan your score and practise with past papers.";

export const metadata: Metadata = {
  ...sharing("AIR 1 Command Centre for CLAT", description, "air1", "/air1"),
  title: { absolute: "AIR 1 Command Centre for CLAT | CLATutor" },
  description,
  // Sample for review: keep it out of search until CLATutor signs it off.
  robots: { index: false, follow: false },
  alternates: { canonical: "/air1" },
  icons: { icon: "/brand/clatutor-mark.svg", shortcut: "/brand/clatutor-mark.svg" },
};

export const viewport: Viewport = { themeColor: "#ffcc00", colorScheme: "light" };

export default function Air1Layout({ children }: { children: React.ReactNode }) {
  return <div className={rootClass}>{children}</div>;
}
