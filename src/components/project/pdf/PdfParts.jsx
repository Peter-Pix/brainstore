export const INK = "#1c1b19";
export const PAPER = "#fbfaf8";
export const MUTED = "#6b6a64";
export const LINE = "#e6e4df";
export const SURFACE = "#f2f1ed";
export const GREEN = "#2f6b4f";
export const ACCENT = "#2f6b4f";
export const SERIF = "Georgia, 'DejaVu Serif', 'Times New Roman', serif";
export const HEAD = SERIF;
export const BODY = "Inter, system-ui, -apple-system, sans-serif";

export const labelStyle = {
  fontFamily: BODY,
  fontSize: 10.5,
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  color: MUTED,
  lineHeight: "16px",
};

export function Kicker({ children, color = MUTED, style }) {
  return <p style={{ ...labelStyle, color, margin: 0, ...style }}>{children}</p>;
}

export function SectionTitle({ num, title, breakBefore = false }) {
  return (
    <div
      data-pdf-block
      data-pdf-heading
      {...(breakBefore ? { "data-pdf-break-before": "true" } : {})}
      style={{ paddingTop: breakBefore ? 8 : 46, paddingBottom: 4 }}
    >
      <Kicker>{num}</Kicker>
      <p
        style={{
          fontFamily: SERIF,
          fontSize: 30,
          fontWeight: 400,
          lineHeight: 1.2,
          color: INK,
          margin: "10px 0 0",
          paddingBottom: 16,
          borderBottom: `1.5px solid ${LINE}`,
        }}
      >
        {title}
      </p>
    </div>
  );
}

export function Para({ children, style }) {
  if (!children) return null;
  return (
    <p
      data-pdf-block
      style={{ fontSize: 14, lineHeight: 1.75, color: INK, margin: 0, padding: "16px 0 4px", ...style }}
    >
      {children}
    </p>
  );
}

export function Quote({ children, label, size = 21, color = MUTED }) {
  if (!children) return null;
  return (
    <div data-pdf-block style={{ padding: "26px 0 6px" }}>
      {label && <Kicker style={{ marginBottom: 8 }}>{label}</Kicker>}
      <p style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: size, lineHeight: 1.5, color, margin: 0 }}>
        {children}
      </p>
    </div>
  );
}

export function SubLabel({ children }) {
  return (
    <p data-pdf-block data-pdf-heading style={{ ...labelStyle, color: INK, margin: 0, padding: "30px 0 8px" }}>
      {children}
    </p>
  );
}

export function TwoColTable({ headLeft, headRight, rows, leftWidth = 250 }) {
  const items = rows.filter((row) => row.left || row.right);
  if (!items.length) return null;
  return (
    <div data-pdf-block style={{ marginTop: 22, border: `1.5px solid ${LINE}`, background: PAPER }}>
      {(headLeft || headRight) && (
        <div style={{ display: "flex", background: SURFACE, borderBottom: `1.5px solid ${LINE}` }}>
          <span style={{ ...labelStyle, width: leftWidth, flexShrink: 0, padding: "12px 14px", boxSizing: "border-box" }}>
            {headLeft}
          </span>
          <span style={{ ...labelStyle, flex: 1, padding: "12px 14px", borderLeft: `1.5px solid ${LINE}` }}>
            {headRight}
          </span>
        </div>
      )}
      {items.map((row, index) => (
        <div
          key={index}
          style={{ display: "flex", borderTop: index === 0 && !(headLeft || headRight) ? "none" : index === 0 ? "none" : `1.5px solid ${LINE}` }}
        >
          <span
            style={{
              width: leftWidth,
              flexShrink: 0,
              padding: "13px 14px",
              boxSizing: "border-box",
              fontSize: 13,
              lineHeight: 1.6,
              fontWeight: row.bold ? 700 : 400,
              color: INK,
            }}
          >
            {row.left}
          </span>
          <span
            style={{
              flex: 1,
              minWidth: 0,
              padding: "13px 14px",
              borderLeft: `1.5px solid ${LINE}`,
              fontSize: 13,
              lineHeight: 1.6,
              color: INK,
            }}
          >
            {row.right}
          </span>
        </div>
      ))}
    </div>
  );
}

export function DashRow({ children }) {
  return (
    <div data-pdf-block style={{ display: "flex", gap: 12, padding: "5px 0" }}>
      <span style={{ flexShrink: 0, color: INK, fontSize: 14, lineHeight: 1.7 }}>—</span>
      <span style={{ flex: 1, minWidth: 0, fontSize: 14, lineHeight: 1.7, color: INK }}>{children}</span>
    </div>
  );
}

export const CheckRow = DashRow;

export function StepRow({ index, title, text }) {
  return (
    <div
      data-pdf-block
      style={{ display: "flex", gap: 18, background: SURFACE, padding: "14px 18px", marginTop: 8, alignItems: "flex-start" }}
    >
      <span style={{ fontFamily: SERIF, fontSize: 18, fontWeight: 700, color: INK, lineHeight: "24px", width: 22, flexShrink: 0 }}>
        {index}.
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: INK, margin: 0 }}>{title}</p>
        <p style={{ fontSize: 13, lineHeight: 1.65, color: MUTED, margin: "3px 0 0" }}>{text}</p>
      </div>
    </div>
  );
}

export function PitfallRow({ title, text }) {
  return (
    <div
      data-pdf-block
      style={{ background: SURFACE, borderLeft: `3px solid ${INK}`, padding: "14px 20px 16px", marginTop: 10 }}
    >
      <p style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.5, color: INK, margin: 0 }}>{title}</p>
      <p style={{ fontSize: 13, lineHeight: 1.65, color: MUTED, margin: "4px 0 0" }}>{text}</p>
    </div>
  );
}

export function PlayerRow({ name, note }) {
  return (
    <div data-pdf-block style={{ display: "flex", gap: 18, padding: "11px 0", borderBottom: `1.5px solid ${LINE}` }}>
      <span style={{ width: 150, flexShrink: 0, fontSize: 13.5, fontWeight: 700, lineHeight: 1.6, color: INK }}>{name}</span>
      <span style={{ flex: 1, minWidth: 0, fontSize: 13, lineHeight: 1.65, color: MUTED }}>{note}</span>
    </div>
  );
}

function RoadmapColumn({ title, color, items }) {
  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      <p
        style={{
          fontFamily: SERIF,
          fontSize: 19,
          fontWeight: 700,
          color,
          margin: 0,
          paddingBottom: 8,
          borderBottom: `1.5px solid ${LINE}`,
        }}
      >
        {title}
      </p>
      {items.length === 0 && <p style={{ fontSize: 13, color: MUTED, margin: "14px 0 0" }}>—</p>}
      {items.map((step, index) => (
        <div key={index} style={{ marginTop: 14 }}>
          <p style={{ fontSize: 13, lineHeight: 1.5, color: INK, margin: 0 }}>{step.title}</p>
          {step.meta && <p style={{ fontSize: 11, lineHeight: 1.5, color: MUTED, margin: "2px 0 0" }}>{step.meta}</p>}
        </div>
      ))}
    </div>
  );
}

export function RoadmapColumns({ steps, labels }) {
  const done = steps.filter((step) => step.done);
  const open = steps.filter((step) => !step.done);
  return (
    <div data-pdf-block style={{ display: "flex", gap: 26, paddingTop: 26 }}>
      <RoadmapColumn title={labels.done} color={GREEN} items={done} />
      <RoadmapColumn title={labels.now} color={INK} items={open.slice(0, 3)} />
      <RoadmapColumn title={labels.next} color={MUTED} items={open.slice(3)} />
    </div>
  );
}