import type { Metadata } from "next";
import Crm from "@/crm/Crm";
import { sharing } from "@/site/share";

const description = "A working sample with made-up students. Open it and try anything; no password is needed.";

export const metadata: Metadata = {
  ...sharing("CLATutor CRM: sample", description, "crm", "/crm/sample"),
  title: { absolute: "CLATutor CRM: sample" },
  description,
  alternates: { canonical: "/crm/sample" },
};

export default function SampleCrmPage() {
  return <Crm sample />;
}
