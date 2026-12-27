import type { Metadata } from "next";
import { Fraunces, Host_Grotesk, STIX_Two_Text } from "next/font/google";
import Footer from "@/site/Footer";
import Header from "@/site/Header";
import { mainLinks, toolLinks } from "@/site/nav";
import WhatsAppButton from "@/site/WhatsAppButton";
import "./site.css";

const grotesk = Host_Grotesk({ subsets: ["latin"], variable: "--ct-sans" });
const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--ct-display" });
const stix = STIX_Two_Text({ subsets: ["latin"], variable: "--ct-serif" });

const title = "CLATutor: CLAT coaching in Bangalore and online";
const description =
  "Classroom CLAT coaching at five Bangalore centres and live online batches of 25. Teaching law aspirants since 2008.";

export const metadata: Metadata = {
  title: { default: title, template: "%s | CLATutor" },
  description,
  keywords: ["CLAT coaching Bangalore", "CLAT 2028", "AILET", "online CLAT coaching", "CLATutor"],
  alternates: { canonical: null },
  openGraph: { type: "website", locale: "en_IN", siteName: "CLATutor", title, description },
  twitter: { card: "summary", title, description, images: [] },
  // A sample for CLATutor to review: keep it out of search until they adopt it.
  robots: { index: false, follow: false },
  icons: { icon: "/brand/clatutor-mark.svg", shortcut: "/brand/clatutor-mark.svg" },
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const links = [...mainLinks, ...toolLinks];
  return (
    <div className={`ct ${grotesk.variable} ${fraunces.variable} ${stix.variable}`}>
      <a href="#content" className="ct-skip">Skip to content</a>
      <Header links={links} />
      <div id="content">{children}</div>
      <Footer links={links} />
      <WhatsAppButton />
    </div>
  );
}
