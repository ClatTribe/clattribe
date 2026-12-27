import Dashboard from "@/portal/components/Dashboard";
import { TEST_SUMMARIES } from "@/portal/content/tests";

export default function PortalHome() {
  return <Dashboard tests={TEST_SUMMARIES} />;
}
