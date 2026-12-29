
export default function PageHeader({ kicker, title, accent, subtitle, right }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "flex-end",
        justifyContent: "space-between",
        gap: 16,
        flexWrap: "wrap",
        marginBottom: 22,
      }}
    >
      <div style={{ minWidth: 0 }}>
        {kicker && (
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "var(--c-brand-gold)",
              marginBottom: 4,
            }}
          >
            {kicker}
          </div>
        )}
        <h1
          className="ds-display"
          style={{
            margin: 0,
            fontSize: 26,
            fontWeight: 600,
            lineHeight: 1.15,
            color: "var(--c-text-primary)",
          }}
        >
          {title}
          {accent ? (
            <>
              {" "}
              <span className="ds-accent ds-grad-text">{accent}</span>
            </>
          ) : null}
        </h1>
        {subtitle && (
          <p
            style={{
              margin: "4px 0 0",
              fontSize: 13,
              lineHeight: 1.5,
              color: "var(--c-text-tertiary)",
              maxWidth: 560,
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
      {right ? <div style={{ flexShrink: 0 }}>{right}</div> : null}
    </div>
  );
}
