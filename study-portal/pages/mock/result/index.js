
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { supabase } from "@/utils/supabaseClient";

const withTimeout = (p, ms) =>
  Promise.race([Promise.resolve(p), new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);

export default function MockResultIndex() {
  const router = useRouter();
  const [msg, setMsg] = useState("Opening your latest result…");

  useEffect(() => {
    let alive = true;
    (async () => {
      let dest = "/?p=mocks";
      try {
        const { data: s } = await withTimeout(supabase.auth.getSession(), 6000);
        const email = s?.session?.user?.email;
        if (email) {
          const { data } = await withTimeout(
            supabase
              .from("mock_plays")
              .select("uid, created_at")
              .eq("user", email)
              .order("created_at", { ascending: false })
              .limit(1),
            10000,
          );
          if (data && data[0]?.uid) dest = `/mock/result/${data[0].uid}`;
        }
      } catch {
        // fall through to the mock list
      }
      if (!alive) return;
      setMsg("Taking you there…");
      router.replace(dest);
    })();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        textAlign: "center",
        fontFamily: "system-ui, sans-serif",
        color: "var(--c-text-primary, #222)",
      }}
    >
      <div>
        <div style={{ fontSize: 16, marginBottom: 14 }}>{msg}</div>
        <Link href="/?p=mocks" style={{ fontSize: 14, color: "var(--c-brand-primary, #7A5C00)", textDecoration: "underline" }}>
          Go to all my mocks
        </Link>
      </div>
    </div>
  );
}
