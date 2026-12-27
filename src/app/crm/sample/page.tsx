import type { Metadata } from "next";
import Crm from "@/crm/Crm";

export const metadata: Metadata = { title: { absolute: "CLATutor CRM: sample" }, alternates: { canonical: "/crm/sample" } };

export default function SampleCrmPage() {
  return <Crm sample />;
}
