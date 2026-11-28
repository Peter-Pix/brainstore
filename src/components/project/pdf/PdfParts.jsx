export const INK = "#0a0a0a";
export const PAPER = "#ffffff";
export const MUTED = "#6f6f6a";
export const LINE = "#e4e4e1";
export const ACCENT = "#facc15";
export const SURFACE = "#f6f6f4";
export const HEAD = "'Space Grotesk', Inter, sans-serif";
export const BODY = "Inter, system-ui, -apple-system, sans-serif";
export const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

export const labelStyle = {
  fontSize: 8.5,
  fontWeight: 800,
  textTransform: "uppercase",
  letterSpacing: "0.1em",
  color: MUTED,
};

export function paragraphs(text, split = /\n{2,}/) {
  return String(text || "")
    .split(split)
    .map((part) => part.trim())
    .filter(Boolean);
}

const TONES = {
  paper: { background: PAPER, color: INK },
  ink: { background: INK, color: "#ffffff" },
  surface: { background: SURFACE, color: INK },
  accent: { background: ACCENT, color: INK },
};

export function Band({ tone = "paper", pad = "0 52px", style, children }) {
  return <div style={{ ...TONES[tone], padding: pad, ...style }}>{children}</div>;
}

export function Kicker({ children, color = MUTED, style }) {
  return <p style={{ ...labelStyle, color, margin: 0, ...style }}>{children}</p>;
}

export function SectionTitle({ num, title, light, style }) {
  return (
    <div
      data-pdf-block
      style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 30, ...style }}
    >
      <span
        style={{
          width: 22,
          height: 22,
          flexShrink: 0,
          background: ACCENT,
          color: INK,
          fontFamily: MONO,
          fontSize: 10,
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {num}
      </span>
      <span
        style={{
          fontFamily: HEAD,
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: light ? "#ffffff" : INK,
        }}
      >
        {title}
      </span>
      <span style={{ flex: 1, height: 1, background: light ? "rgba(255,255,255,0.22)" : LINE }} />
    </div>
  );
}

export function Para({ children, light, muted, style }) {
  if (!children) return null;
  return (
    <p
      data-pdf-block
      style={{
        fontSize: 11.5,
        lineHeight: 1.68,
        fontWeight: 500,
        color: light ? "rgba(255,255,255,0.78)" : muted ? MUTED : INK,
        margin: "10px 0 0",
        ...style,
      }}
    >
      {children}
    </p>
  );
}

export function SubLabel({ children, style }) {
  return (
    <p data-pdf-block style={{ ...labelStyle, color: INK, margin: "18px 0 0", ...style }}>
      {children}
    </p>
  );
}

export function Stat({ label, value, first, small }) {
  return (
    <div
      style={{
        flex: 1,
        paddingLeft: first ? 0 : 14,
        marginLeft: first ? 0 : 14,
        borderLeft: first ? "none" : `1px solid ${LINE}`,
      }}
    >
      <p style={{ ...labelStyle, margin: 0 }}>{label}</p>
      <p
        style={{
          fontFamily: HEAD,
          fontSize: small ? 13 : 19,
          fontWeight: 700,
          lineHeight: 1.28,
          margin: "6px 0 0",
        }}
      >
        {value}
      </p>
    </div>
  );
}

export function Card({ index, title, text }) {
  return (
    <div
      style={{
        flex: 1,
        background: SURFACE,
        borderTop: `3px solid ${INK}`,
        padding: "14px 14px 16px",
      }}
    >
      <span style={{ fontFamily: MONO, fontSize: 9.5, fontWeight: 700, color: MUTED }}>
        {index}
      </span>
      <p style={{ fontFamily: HEAD, fontSize: 12, fontWeight: 700, lineHeight: 1.3, margin: "8px 0 0" }}>
        {title}
      </p>
      <p style={{ fontSize: 10.5, lineHeight: 1.6, color: MUTED, margin: "6px 0 0" }}>{text}</p>
    </div>
  );
}

export function StepRow({ index, title, text }) {
  return (
    <div
      data-pdf-block
      style={{ display: "flex", gap: 14, padding: "12px 0", borderBottom: `1px solid ${LINE}` }}
    >
      <span
        style={{
          width: 26,
          height: 26,
          flexShrink: 0,
          background: INK,
          color: "#ffffff",
          fontFamily: MONO,
          fontSize: 11,
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {index}
      </span>
      <div style={{ flex: 1 }}>
        <p style={{ fontFamily: HEAD, fontSize: 12.5, fontWeight: 700, lineHeight: 1.35, margin: 0 }}>
          {title}
        </p>
        <p style={{ fontSize: 11, lineHeight: 1.62, color: MUTED, margin: "4px 0 0" }}>{text}</p>
      </div>
    </div>
  );
}

export function CheckRow({ children, last }) {
  return (
    <div
      data-pdf-block
      style={{
        display: "flex",
        gap: 10,
        alignItems: "flex-start",
        padding: "9px 0",
        borderBottom: last ? "none" : `1px solid ${LINE}`,
      }}
    >
      <span
        style={{ width: 12, height: 12, flexShrink: 0, border: `2px solid ${INK}`, marginTop: 3 }}
      />
      <span style={{ fontSize: 11.5, lineHeight: 1.6, fontWeight: 500 }}>{children}</span>
    </div>
  );
}

export function PlayerRow({ name, note, last }) {
  return (
    <div
      data-pdf-block
      style={{
        display: "flex",
        gap: 14,
        padding: "8px 0",
        borderBottom: last ? "none" : `1px solid ${LINE}`,
      }}
    >
      <span style={{ width: 128, flexShrink: 0, fontFamily: HEAD, fontSize: 11.5, fontWeight: 700 }}>
        {name}
      </span>
      <span style={{ flex: 1, fontSize: 11, lineHeight: 1.6, color: MUTED }}>{note}</span>
    </div>
  );
}