export const INK = "#0a0a0a";
export const PAPER = "#ffffff";
export const MUTED = "#5f5f5a";
export const LINE = "#e4e4e1";
export const ACCENT = "#facc15";
export const SURFACE = "#f6f6f4";
export const HEAD = "'Space Grotesk', Inter, sans-serif";
export const BODY = "Inter, system-ui, -apple-system, sans-serif";

export const labelStyle = {
  fontSize: 9,
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: "0.1em",
  color: MUTED,
  lineHeight: "14px",
};

// Boxes are centred with line-height, not flexbox: the PDF renderer places text
// inside flex boxes a few pixels too low.
const box = (size, background, color, fontSize) => ({
  width: size,
  height: size,
  flexShrink: 0,
  background,
  color,
  fontFamily: HEAD,
  fontSize,
  fontWeight: 700,
  lineHeight: `${size}px`,
  textAlign: "center",
});

export function Kicker({ children, color = MUTED, style }) {
  return <p style={{ ...labelStyle, color, margin: 0, ...style }}>{children}</p>;
}

export function SectionTitle({ num, title }) {
  return (
    <div
      data-pdf-block
      data-pdf-heading
      style={{ display: "flex", alignItems: "center", gap: 12, paddingTop: 34 }}
    >
      <span style={box(24, ACCENT, INK, 11)}>{num}</span>
      <span
        style={{
          fontFamily: HEAD,
          fontSize: 14,
          fontWeight: 700,
          lineHeight: "24px",
          letterSpacing: "0.07em",
          textTransform: "uppercase",
        }}
      >
        {title}
      </span>
      <span style={{ flex: 1, height: 1, background: LINE }} />
    </div>
  );
}

export function Para({ children, style }) {
  if (!children) return null;
  return (
    <p
      data-pdf-block
      style={{ fontSize: 12, lineHeight: 1.7, fontWeight: 400, color: INK, margin: 0, padding: "12px 0 0", ...style }}
    >
      {children}
    </p>
  );
}

export function SubLabel({ children }) {
  return (
    <p data-pdf-block data-pdf-heading style={{ ...labelStyle, color: INK, margin: 0, padding: "20px 0 4px" }}>
      {children}
    </p>
  );
}

export function Stat({ label, value, first }) {
  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        paddingLeft: first ? 0 : 16,
        borderLeft: first ? "none" : `1px solid ${LINE}`,
      }}
    >
      <p style={{ ...labelStyle, margin: 0, height: 28 }}>{label}</p>
      <p style={{ fontFamily: HEAD, fontSize: 14, fontWeight: 700, lineHeight: 1.35, margin: "4px 0 0" }}>
        {value}
      </p>
    </div>
  );
}

export function Card({ index, title, text }) {
  return (
    <div style={{ flex: 1, minWidth: 0, background: SURFACE, borderTop: `3px solid ${INK}`, padding: "16px 16px 20px" }}>
      <p style={{ ...labelStyle, margin: 0 }}>{index}</p>
      <p style={{ fontFamily: HEAD, fontSize: 13, fontWeight: 700, lineHeight: 1.35, margin: "8px 0 0" }}>{title}</p>
      <p style={{ fontSize: 11, lineHeight: 1.65, color: MUTED, margin: "8px 0 0" }}>{text}</p>
    </div>
  );
}

export function StepRow({ index, title, text }) {
  return (
    <div data-pdf-block style={{ display: "flex", gap: 16, padding: "14px 0", borderBottom: `1px solid ${LINE}` }}>
      <span style={box(26, INK, "#ffffff", 12)}>{index}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontFamily: HEAD, fontSize: 13, fontWeight: 700, lineHeight: "26px", margin: 0 }}>{title}</p>
        <p style={{ fontSize: 11.5, lineHeight: 1.65, color: MUTED, margin: "2px 0 0" }}>{text}</p>
      </div>
    </div>
  );
}

export function PitfallRow({ title, text }) {
  return (
    <div
      data-pdf-block
      style={{ background: SURFACE, borderLeft: `4px solid ${ACCENT}`, padding: "14px 18px 16px", marginTop: 10 }}
    >
      <p style={{ fontFamily: HEAD, fontSize: 13, fontWeight: 700, lineHeight: 1.35, margin: 0 }}>{title}</p>
      <p style={{ fontSize: 11.5, lineHeight: 1.65, color: MUTED, margin: "4px 0 0" }}>{text}</p>
    </div>
  );
}

export function CheckRow({ children }) {
  return (
    <div data-pdf-block style={{ display: "flex", gap: 14, padding: "11px 0", borderBottom: `1px solid ${LINE}` }}>
      <span style={{ width: 13, height: 13, flexShrink: 0, border: `2px solid ${INK}`, marginTop: 3, boxSizing: "border-box" }} />
      <span style={{ flex: 1, minWidth: 0, fontSize: 12, lineHeight: 1.6 }}>{children}</span>
    </div>
  );
}

export function PlayerRow({ name, note }) {
  return (
    <div data-pdf-block style={{ display: "flex", gap: 16, padding: "10px 0", borderBottom: `1px solid ${LINE}` }}>
      <span style={{ width: 130, flexShrink: 0, fontFamily: HEAD, fontSize: 12, fontWeight: 700, lineHeight: 1.6 }}>
        {name}
      </span>
      <span style={{ flex: 1, minWidth: 0, fontSize: 11.5, lineHeight: 1.6, color: MUTED }}>{note}</span>
    </div>
  );
}

export function RoadmapRow({ index, done, title, description, meta }) {
  return (
    <div data-pdf-block style={{ display: "flex", gap: 14, padding: "11px 0", borderBottom: `1px solid ${LINE}` }}>
      <span style={{ ...box(22, done ? INK : SURFACE, done ? "#ffffff" : INK, 10), fontSize: 10 }}>
        {done ? "✓" : index}
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontFamily: HEAD, fontSize: 12.5, fontWeight: 700, lineHeight: "22px", margin: 0 }}>{title}</p>
        {meta && <p style={{ ...labelStyle, margin: "1px 0 0" }}>{meta}</p>}
        {description && (
          <p style={{ fontSize: 11, lineHeight: 1.6, color: MUTED, margin: "4px 0 0" }}>{description}</p>
        )}
      </div>
    </div>
  );
}