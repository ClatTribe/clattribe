import type { Metadata, Viewport } from "next";
import { rootClass } from "../air1/fonts";
import "../air1/air1.css";
import "./gk.css";

export const metadata: Metadata = {
  title: { absolute: "GK Capsule for CLAT | CLATutor" },
  description:
    "Current affairs for CLAT with the law behind each story, plus flashcards, a quiz, landmark cases and static GK.",
  // Sample for review: keep it out of search until CLATutor signs it off.
  robots: { index: false, follow: false },
  alternates: { canonical: "/gk-capsule" },
  openGraph: { title: "GK Capsule for CLAT", siteName: "CLATutor", url: "/gk-capsule", images: [] },
};

export const viewport: Viewport = { themeColor: "#ffcc00", colorScheme: "light" };

export default function GkLayout({ children }: { children: React.ReactNode }) {
  return <div className={rootClass}>{children}</div>;
}
