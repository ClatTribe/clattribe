
import { useEffect, useState } from "react";
import { X, Lock, MessageCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { WHATSAPP_UPSELL_URL, PLANS_URL } from "@/lib/demo";

const PERKS = [
  "Full mocks, sectional tests and concept tests for CLAT",
  "Official past papers as timed mocks, with a detailed report after each attempt",
  "Live classes, recordings and books",
  "1-on-1 mentor sessions, doubt solving and daily practice",
];

export default function UpsellModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const fire = () => setOpen(true);
    window.addEventListener("ct:upsell", fire);
    return () => window.removeEventListener("ct:upsell", fire);
  }, []);

  if (!open) return null;

  return (
    <div
      onClick={() => setOpen(false)}
      style={{ position: "fixed", inset: 0, zIndex: 10000, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 18 }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 470, width: "100%", background: "var(--c-surface)", border: "1px solid var(--c-border-faint)", borderRadius: 20, padding: "26px 26px 22px", position: "relative", boxShadow: "0 18px 60px rgba(0,0,0,0.35)" }}
      >
        <button
          onClick={() => setOpen(false)}
          style={{ position: "absolute", top: 14, right: 14, background: "none", border: "none", cursor: "pointer", color: "var(--c-text-tertiary)", padding: 4 }}
          aria-label="Close"
        >
          <X size={18} />
        </button>
        <div style={{ width: 42, height: 42, borderRadius: 13, display: "grid", placeItems: "center", background: "var(--c-brand-gold-tint)", color: "var(--c-brand-gold)", marginBottom: 14 }}>
          <Lock size={20} />
        </div>
        <div className="ds-display" style={{ fontSize: 22, lineHeight: 1.2, color: "var(--c-text-primary)" }}>
          Unlock the full <span className="ds-grad-text">CLATutor</span> portal
        </div>
        <ul style={{ margin: "14px 0 4px", padding: 0, listStyle: "none" }}>
          {PERKS.map((p) => (
            <li key={p} style={{ display: "flex", gap: 9, alignItems: "flex-start", fontSize: 13, lineHeight: 1.55, color: "var(--c-text-secondary)", marginBottom: 8 }}>
              <span style={{ color: "var(--c-brand-gold)", fontWeight: 800, flexShrink: 0 }}>✓</span>
              {p}
            </li>
          ))}
        </ul>
        <a
          href={WHATSAPP_UPSELL_URL}
          target="_blank"
          rel="noreferrer"
          style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 14, padding: "13px 18px", borderRadius: 999, background: "var(--c-mock-banner-btn-bg)", color: "var(--c-mock-banner-btn-fg)", fontWeight: 700, fontSize: 14, textDecoration: "none" }}
        >
          <MessageCircle size={16} /> Chat with us on WhatsApp
        </a>
        <a
          href={PLANS_URL}
          target="_blank"
          rel="noreferrer"
          style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 7, marginTop: 9, padding: "11px 18px", borderRadius: 999, background: "transparent", border: "1px solid var(--c-border-soft)", color: "var(--c-text-secondary)", fontWeight: 600, fontSize: 13, textDecoration: "none" }}
        >
          See plans and pricing <ArrowRight size={14} />
        </a>
        <Link
          href="/connect"
          style={{ display: "block", fontSize: 11.5, color: "var(--c-text-secondary)", textAlign: "center", marginTop: 10, textDecoration: "underline", textUnderlineOffset: 3 }}
        >
          Not sure yet? Book a free call with a mentor →
        </Link>
      </div>
    </div>
  );
}

// Slim persistent strip for the demo account only.
export function DemoBanner() {
  return (
    <div
      className="pt-[58px] pb-[10px] px-4 lg:pt-2 lg:pb-2 lg:pr-[460px]"
      style={{ display: "flex", alignItems: "center", justifyContent: "flex-start", gap: 12, background: "var(--c-brand-gold-tint)", borderBottom: "1px solid var(--c-border-faint)", fontSize: 12.5, color: "var(--c-text-secondary)", flexWrap: "wrap" }}
    >
      <span>
        This is a <b style={{ color: "var(--c-brand-gold)" }}>demo</b> of the CLATutor student portal.
      </span>
      <button
        onClick={() => window.dispatchEvent(new CustomEvent("ct:upsell", { detail: { source: "banner" } }))}
        style={{ background: "var(--c-mock-banner-btn-bg)", color: "var(--c-mock-banner-btn-fg)", border: "none", borderRadius: 999, padding: "5px 14px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}
      >
        Get full access →
      </button>
    </div>
  );
}
