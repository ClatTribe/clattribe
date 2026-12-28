import type { Metadata, Viewport } from "next";
import { sharing } from "@/site/share";
import { rootClass } from "../air1/fonts";
import "../air1/air1.css";
import "./gk.css";

const description =
  "Current affairs for CLAT with the law behind each story, plus flashcards, a quiz, landmark cases and static GK.";

export const metadata: Metadata = {
  ...sharing("GK Capsule for CLAT", description, "gk-capsule", "/gk-capsule"),
  title: { absolute: "GK Capsule for CLAT | CLATutor" },
  description,
  // Sample for review: keep it out of search until CLATutor signs it off.
  robots: { index: false, follow: false },
  alternates: { canonical: "/gk-capsule" },
  icons: { icon: "/brand/clatutor-mark.svg", shortcut: "/brand/clatutor-mark.svg" },
};

export const viewport: Viewport = { themeColor: "#ffcc00", colorScheme: "light" };

export default function GkLayout({ children }: { children: React.ReactNode }) {
  return <div className={rootClass}>{children}</div>;
}
