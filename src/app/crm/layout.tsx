import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { sharing } from "@/site/share";
import "./crm.css";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--crm-sans" });

const description = "Enquiries, follow-ups and enrolments for CLATutor, Bangalore";

export const metadata: Metadata = {
  ...sharing("CLATutor CRM", description, "crm", "/crm"),
  title: { absolute: "CLATutor CRM" },
  description,
  icons: { icon: "/crm/icon.svg" },
  alternates: { canonical: "/crm" },
  // A staff tool, shown as a sample: keep it out of search.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function CrmLayout({ children }: { children: React.ReactNode }) {
  return <div className={`crm ${poppins.variable}`}>{children}</div>;
}
