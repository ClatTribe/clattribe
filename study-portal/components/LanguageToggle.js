import { useLang } from "@/lib/lang";

export default function LanguageToggle({ inline = false }) {
  // inline=true renders in normal flow (for test/mock/result headers,
  // which have their own flex rows), fixed positioning there floats the
  // pill over other header buttons ("Back to dashboard" overlap bug).
  const { lang, setLang } = useLang();

  const seg = (on) => ({
    fontFamily: "inherit",
    fontSize: 12,
    fontWeight: 600,
    lineHeight: 1,
    padding: "8px 13px",
    borderRadius: 999,
    border: "none",
    cursor: "pointer",
    transition: "all .15s",
    background: on ? "var(--c-accent-grad)" : "transparent",
    color: on ? "#131316" : "var(--c-text-tertiary)",
  });

  return (
    <div
      role="group"
      aria-label="Language"
      className={(inline ? "" : "fixed z-30 right-[166px] lg:right-[214px] ") + "inline-flex items-center rounded-full"}
      style={{
        ...(inline ? {} : { top: "12px" }),
        height: "38px",
        padding: "3px",
        background: "var(--c-surface)",
        border: "1px solid var(--c-border-soft)",
        boxShadow: "var(--c-shadow-xs)",
      }}
    >
      <button
        type="button"
        onClick={() => setLang("hi")}
        aria-pressed={lang === "hi"}
        aria-label="Hinglish"
        style={seg(lang === "hi")}
      >
        हिं
      </button>
      <button
        type="button"
        onClick={() => setLang("en")}
        aria-pressed={lang === "en"}
        aria-label="English"
        style={seg(lang === "en")}
      >
        EN
      </button>
    </div>
  );
}
