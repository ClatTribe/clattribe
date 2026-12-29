import Head from "next/head";
import HomeLogo from "@/components/HomeLogo";
import { BASE, HOME_URL } from "@/lib/brand";

// A full screen for a page that cannot open: the logo, one plain reason and two ways out.
export default function NoWay({ title, text, signedOut, from }) {
  const btn = { display: "block", padding: "13px 20px", borderRadius: 12, fontWeight: 600, fontSize: 15, textDecoration: "none" };
  return (
    <main style={{ minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, background: "var(--c-bg)", color: "var(--c-text-primary)", fontFamily: "Poppins, sans-serif" }}>
      <Head><title>{`${title} | CLATutor`}</title></Head>
      <div style={{ width: "100%", maxWidth: 420, textAlign: "center" }}>
        <HomeLogo style={{ display: "block", width: "fit-content", margin: "0 auto 28px" }}>
          <img src={BASE + "/logo.png"} alt="CLATutor" style={{ height: 56, width: "auto" }} />
        </HomeLogo>
        <h1 style={{ fontSize: 24, fontWeight: 700, margin: "0 0 10px" }}>{title}</h1>
        <p style={{ fontSize: 15, lineHeight: 1.6, color: "var(--c-text-secondary)", margin: "0 0 26px" }}>{text}</p>
        <div style={{ display: "grid", gap: 10 }}>
          <a href={BASE + (signedOut ? "/login" + (from ? "?redirectTo=" + encodeURIComponent(from) : "") : "/")} style={{ ...btn, background: "#ffcc00", color: "#0a0a0a" }}>{signedOut ? "Sign in" : "Open my study portal"}</a>
          <a href={HOME_URL} style={{ ...btn, border: "1px solid var(--c-border-soft)", color: "var(--c-text-primary)" }}>Go to the website home page</a>
        </div>
      </div>
    </main>
  );
}
