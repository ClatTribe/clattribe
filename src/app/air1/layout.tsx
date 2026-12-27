import type { Metadata, Viewport } from "next";
import { rootClass } from "./fonts";
import "./air1.css";

export const metadata: Metadata = {
  title: { absolute: "AIR 1 Command Centre for CLAT | CLATutor" },
  description:
    "Check which National Law Universities your CLAT rank can reach, track law entrance forms and dates, plan your score and practise with past papers.",
  // Sample for review: keep it out of search until CLATutor signs it off.
  robots: { index: false, follow: false },
  alternates: { canonical: "/air1" },
  openGraph: { title: "AIR 1 Command Centre for CLAT", siteName: "CLATutor", url: "/air1", images: [] },
};

export const viewport: Viewport = { themeColor: "#ffcc00", colorScheme: "light" };

export default function Air1Layout({ children }: { children: React.ReactNode }) {
  return <div className={rootClass}>{children}</div>;
}
