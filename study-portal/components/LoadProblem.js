// LoadProblem.js, one small "could not load, try again" card for the trainers.
export default function LoadProblem({ what, onRetry }) {
  return (
    <div className="p-6" style={{ background: "var(--c-surface)", border: "1px solid var(--c-border-faint)", borderRadius: 16, boxShadow: "var(--c-shadow-xs)" }}>
      <p style={{ fontSize: 14, color: "var(--c-text-secondary)", margin: 0 }}>Could not load {what}. Check your internet and try again.</p>
      <button type="button" onClick={onRetry} className="mt-4" style={{ background: "var(--c-mock-banner-btn-bg)", color: "var(--c-mock-banner-btn-fg)", fontWeight: 600, fontSize: 13.5, borderRadius: 999, padding: "10px 24px", border: "none", cursor: "pointer", fontFamily: "inherit" }}>
        Try again
      </button>
    </div>
  );
}
