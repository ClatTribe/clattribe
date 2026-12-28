import type { Metadata } from "next";
import { Archivo, Poppins, STIX_Two_Text } from "next/font/google";
import Shell from "@/portal/components/Shell";
import { sharing } from "@/site/share";
import "./portal.css";

const ui = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--pt-ui" });
const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--pt-display" });
const reading = STIX_Two_Text({ subsets: ["latin"], variable: "--pt-reading" });

const description = "Daily plan, timed practice and revision for CLAT 2028.";

export const metadata: Metadata = {
  ...sharing("CLATutor study portal", description, "portal", "/portal"),
  title: { absolute: "Study portal | CLATutor", template: "%s | CLATutor study portal" },
  description,
  alternates: { canonical: "/portal" },
  icons: { icon: "/portal/clatutor-mark.svg" },
  // A sample for CLATutor to look at, not yet approved by them: keep it out of search.
  robots: { index: false, follow: false },
};

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`pt ${display.variable} ${ui.variable} ${reading.variable}`}>
      <Shell>{children}</Shell>
    </div>
  );
}
