import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./crm.css";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--crm-sans" });

export const metadata: Metadata = {
  title: { absolute: "CLATutor CRM" },
  description: "Enquiries, follow-ups and enrolments for CLATutor, Bangalore",
  icons: { icon: "/crm/icon.svg" },
  alternates: { canonical: "/crm" },
  openGraph: { title: "CLATutor CRM", siteName: "CLATutor", url: "/crm", images: [] },
  // A staff tool, shown as a sample: keep it out of search.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function CrmLayout({ children }: { children: React.ReactNode }) {
  return <div className={`crm ${poppins.variable}`}>{children}</div>;
}
