import type { Metadata, Viewport } from "next";
import { Host_Grotesk } from "next/font/google";
import "./air1.css";

const grotesk = Host_Grotesk({ subsets: ["latin"], variable: "--font-air1" });

export const metadata: Metadata = {
  title: { absolute: "AIR 1 Command Centre for CLAT | CLATutor" },
  description:
    "Check which National Law Universities your CLAT rank can reach, track law entrance forms and dates, plan your score and practise with past papers.",
  // Sample for review: keep it out of search until CLATutor signs it off.
  robots: { index: false, follow: false },
  alternates: { canonical: "/air1" },
  openGraph: { title: "AIR 1 Command Centre for CLAT", siteName: "CLATutor", url: "/air1", images: [] },
};

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

export default function Air1Layout({ children }: { children: React.ReactNode }) {
  return <div className={`air1 ${grotesk.variable}`}>{children}</div>;
}
