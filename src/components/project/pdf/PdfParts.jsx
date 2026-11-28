export const INK = "#0a0a0a";
export const MUTED = "#6b6b6b";
export const LINE = "#d6d6d6";
export const ACCENT = "#facc15";
export const SURFACE = "#f6f6f4";
export const HEAD = "'Space Grotesk', Inter, sans-serif";
export const BODY = "Inter, system-ui, -apple-system, sans-serif";
export const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

export const labelStyle = {
  fontSize: 8.5,
  fontWeight: 800,
  textTransform: "uppercase",
  letterSpacing: "0.09em",
  color: MUTED,
};

export function paragraphs(text, split = /\n{2,}/) {
  return String(text || "")
    .split(split)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function Section({ num, title }) {
  return (
    <div
      data-pdf-block
      style={{
        marginTop: 34,
        borderBottom: `3px solid ${INK}`,
        paddingBottom: 8,
        display: "flex",
        alignItems: "center",
        gap: 10,
      }}
    >
      <span
        style={{
          fontFamily: MONO,
          fontSize: 10,
          fontWeight: 700,
          background: INK,
          color: "#fff",
          padding: "2px 6px",
        }}
      >
        {num}
      </span>
      <span
        style={{
          fontFamily: HEAD,
          fontSize: 15,
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
        }}
      >
        {title}
      </span>
    </div>
  );
}

export function SubHead({ children }) {
  return (
    <div data-pdf-block style={{ ...labelStyle, color: INK, marginTop: 14, marginBottom: 2 }}>
      {children}
    </div>
  );
}

export function Para({ children, muted }) {
  if (!children) return null;
  return (
    <p
      data-pdf-block
      style={{
        fontSize: 11.5,
        lineHeight: 1.65,
        fontWeight: 500,
        marginTop: 8,
        color: muted ? MUTED : INK,
      }}
    >
      {children}
    </p>
  );
}

export function Row({ label, children }) {
  if (!children) return null;
  return (
    <div
      data-pdf-block
      style={{
        display: "flex",
        gap: 16,
        padding: "7px 0",
        borderBottom: `1px solid ${LINE}`,
      }}
    >
      <div style={{ width: 148, flexShrink: 0, ...labelStyle, paddingTop: 2 }}>{label}</div>
      <div style={{ fontSize: 11.5, lineHeight: 1.6, fontWeight: 500 }}>{children}</div>
    </div>
  );
}

export function Bullets({ items }) {
  return (items || []).map((item, index) => (
    <div
      key={index}
      data-pdf-block
      style={{ display: "flex", gap: 8, padding: "3px 0", fontSize: 11.5, lineHeight: 1.6 }}
    >
      <span
        style={{ width: 6, height: 6, background: INK, marginTop: 7, flexShrink: 0 }}
      />
      <span>{item}</span>
    </div>
  ));
}