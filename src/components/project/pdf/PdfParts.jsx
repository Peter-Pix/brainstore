export const INK = "#0a0a0a";
export const PAPER = "#ffffff";
export const MUTED = "#4b4b46";
export const LINE = "#d4d4cf";
export const ACCENT = "#facc15";
export const GREEN = "#4ade80";
export const SURFACE = "#f8f8f5";
export const HEAD = "'Space Grotesk', Inter, sans-serif";
export const BODY = "Inter, system-ui, -apple-system, sans-serif";

export const SHADOW_SM = "4px 4px 0px #0a0a0a";
export const SHADOW_MD = "6px 6px 0px #0a0a0a";

export const labelStyle = {
  fontFamily: HEAD,
  fontSize: 10.5,
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: "0.09em",
  color: MUTED,
  lineHeight: "16px",
};

// Boxes are centred with line-height, not flexbox: the PDF renderer places text
// inside flex boxes a few pixels too low.
const box = (size, background, color, fontSize, border = true) => ({
  width: size,
  height: size,
  flexShrink: 0,
  background,
  color,
  fontFamily: HEAD,
  fontSize,
  fontWeight: 700,
  lineHeight: `${border ? size - 4 : size}px`,
  textAlign: "center",
  border: border ? `2px solid ${INK}` : "none",
  boxSizing: "border-box",
});

export function Kicker({ children, color = MUTED, style }) {
  return <p style={{ ...labelStyle, color, margin: 0, ...style }}>{children}</p>;
}

export function SectionTitle({ num, title, breakBefore = false }) {
  return (
    <div
      data-pdf-block
      data-pdf-heading
      {...(breakBefore ? { "data-pdf-break-before": "true" } : {})}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        paddingTop: breakBefore ? 8 : 38,
        paddingBottom: 6,
      }}
    >
      <span style={{ ...box(30, ACCENT, INK, 13, true), boxShadow: "3px 3px 0px #0a0a0a" }}>{num}</span>
      <span
        style={{
          fontFamily: HEAD,
          fontSize: 16.5,
          fontWeight: 700,
          lineHeight: "30px",
          letterSpacing: "0.05em",
          textTransform: "uppercase",
          color: INK,
        }}
      >
        {title}
      </span>
      <span style={{ flex: 1, height: 2.5, background: INK }} />
    </div>
  );
}

export function Para({ children, style }) {
  if (!children) return null;
  return (
    <p
      data-pdf-block
      style={{
        fontSize: 14.5,
        lineHeight: 1.75,
        fontWeight: 400,
        color: INK,
        margin: 0,
        padding: "14px 0 4px",
        ...style,
      }}
    >
      {children}
    </p>
  );
}

export function SubLabel({ children }) {
  return (
    <p data-pdf-block data-pdf-heading style={{ ...labelStyle, color: INK, margin: 0, padding: "22px 0 6px" }}>
      {children}
    </p>
  );
}

export function Card({ index, title, text }) {
  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        background: PAPER,
        border: `2.5px solid ${INK}`,
        boxShadow: SHADOW_SM,
        padding: "20px 18px 22px",
        boxSizing: "border-box",
      }}
    >
      <span style={{ ...box(26, ACCENT, INK, 11.5, true), display: "inline-block" }}>{index}</span>
      <p style={{ fontFamily: HEAD, fontSize: 15, fontWeight: 700, lineHeight: 1.35, color: INK, margin: "12px 0 0" }}>
        {title}
      </p>
      <p style={{ fontSize: 13.5, lineHeight: 1.65, color: MUTED, margin: "8px 0 0" }}>{text}</p>
    </div>
  );
}

export function StepRow({ index, title, text }) {
  return (
    <div data-pdf-block style={{ display: "flex", gap: 16, padding: "18px 0", borderBottom: `1.5px solid ${LINE}` }}>
      <span style={{ ...box(30, INK, "#ffffff", 13.5, false), boxShadow: `3px 3px 0px ${ACCENT}` }}>{index}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontFamily: HEAD, fontSize: 15.5, fontWeight: 700, lineHeight: "30px", color: INK, margin: 0 }}>
          {title}
        </p>
        <p style={{ fontSize: 14, lineHeight: 1.7, color: MUTED, margin: "4px 0 0" }}>{text}</p>
      </div>
    </div>
  );
}

export function PitfallRow({ title, text }) {
  return (
    <div
      data-pdf-block
      style={{
        background: PAPER,
        border: `2.5px solid ${INK}`,
        borderLeft: `8px solid ${ACCENT}`,
        boxShadow: SHADOW_SM,
        padding: "18px 22px 20px",
        marginTop: 16,
        boxSizing: "border-box",
      }}
    >
      <p style={{ fontFamily: HEAD, fontSize: 15.5, fontWeight: 700, lineHeight: 1.35, color: INK, margin: 0 }}>
        {title}
      </p>
      <p style={{ fontSize: 14, lineHeight: 1.7, color: MUTED, margin: "6px 0 0" }}>{text}</p>
    </div>
  );
}

export function CheckRow({ children }) {
  return (
    <div data-pdf-block style={{ display: "flex", gap: 14, padding: "16px 0", borderBottom: `1.5px solid ${LINE}` }}>
      <span
        style={{
          width: 18,
          height: 18,
          flexShrink: 0,
          border: `2.5px solid ${INK}`,
          background: ACCENT,
          marginTop: 3,
          boxSizing: "border-box",
        }}
      />
      <span style={{ flex: 1, minWidth: 0, fontSize: 14.5, lineHeight: 1.65, color: INK }}>{children}</span>
    </div>
  );
}

export function PlayerRow({ name, note }) {
  return (
    <div data-pdf-block style={{ display: "flex", gap: 18, padding: "16px 0", borderBottom: `1.5px solid ${LINE}` }}>
      <span style={{ width: 155, flexShrink: 0, fontFamily: HEAD, fontSize: 14.5, fontWeight: 700, lineHeight: 1.55, color: INK }}>
        {name}
      </span>
      <span style={{ flex: 1, minWidth: 0, fontSize: 14, lineHeight: 1.68, color: MUTED }}>{note}</span>
    </div>
  );
}

export function RoadmapRow({ index, done, title, description, meta }) {
  return (
    <div
      data-pdf-block
      style={{
        display: "flex",
        gap: 16,
        padding: "16px 18px",
        marginTop: 12,
        border: `2px solid ${INK}`,
        background: done ? "#f0fdf4" : PAPER,
        boxShadow: "3px 3px 0px #0a0a0a",
        boxSizing: "border-box",
      }}
    >
      <span style={box(28, done ? GREEN : ACCENT, INK, 12.5, true)}>
        {done ? "✓" : index}
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontFamily: HEAD, fontSize: 15, fontWeight: 700, lineHeight: "26px", color: INK, margin: 0 }}>
          {title}
        </p>
        {meta && <p style={{ ...labelStyle, color: INK, margin: "4px 0 0" }}>{meta}</p>}
        {description && (
          <p style={{ fontSize: 13.5, lineHeight: 1.68, color: MUTED, margin: "6px 0 0" }}>{description}</p>
        )}
      </div>
    </div>
  );
}