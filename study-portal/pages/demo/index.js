
import { useEffect } from "react";
import { useRouter } from "next/router";
import { supabase } from "@/utils/supabaseClient";
import Loader from "@/components/Loader";

export default function DemoGateway() {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await supabase.auth.getUser();
        if (cancelled) return;
        if (data?.user?.email) router.replace("/");
        else router.replace("/login?redirectTo=/demo");
      } catch (e) {
        if (!cancelled) router.replace("/login?redirectTo=/demo");
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ background: "var(--c-bg)", color: "var(--c-text-primary)", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <Loader />
      <p style={{ marginTop: 12, color: "var(--c-text-tertiary)", fontSize: 14 }}>Opening the demo portal…</p>
    </div>
  );
}
