import { ACCENT, HEAD, INK, Kicker, LINE, MUTED, SURFACE, labelStyle } from "@/components/project/pdf/PdfParts";

function Point({ label, text }) {
  if (!text) return null;
  return (
    <div style={{ marginTop: 22 }}>
      <p style={{ ...labelStyle, color: ACCENT, margin: 0 }}>{label}</p>
      <p style={{ fontSize: 12.5, lineHeight: 1.75, color: "rgba(255,255,255,0.88)", margin: "6px 0 0" }}>
        {text}
      </p>
    </div>
  );
}

export function ChallengeBlock({ challenge, t }) {
  return (
    <div data-pdf-block style={{ background: INK, color: "#ffffff", padding: "32px 34px 30px", marginTop: 34 }}>
      <Kicker color={ACCENT}>{t("pdf_challenge")}</Kicker>
      <p style={{ fontFamily: HEAD, fontSize: 22, lineHeight: 1.3, fontWeight: 700, color: "#ffffff", margin: "10px 0 0" }}>
        {challenge.title}
      </p>
      <Point label={t("pdf_challenge_hard")} text={challenge.hard} />
      <Point label={t("pdf_challenge_why")} text={challenge.why_not_everyone} />
      <Point label={t("pdf_challenge_how")} text={challenge.how} />
      {challenge.proof && (
        <div style={{ background: ACCENT, color: INK, padding: "16px 20px 18px", marginTop: 26 }}>
          <p style={{ ...labelStyle, color: "rgba(0,0,0,0.6)", margin: 0 }}>{t("pdf_challenge_proof")}</p>
          <p style={{ fontFamily: HEAD, fontSize: 14, lineHeight: 1.55, fontWeight: 500, margin: "6px 0 0" }}>
            {challenge.proof}
          </p>
        </div>
      )}
    </div>
  );
}

function Column({ label, items, mark }) {
  return (
    <div style={{ flex: 1, minWidth: 0, background: SURFACE, padding: "20px 22px 22px" }}>
      <p style={{ ...labelStyle, color: INK, margin: 0 }}>{label}</p>
      {items.map((item, index) => (
        <div
          key={index}
          style={{
            display: "flex",
            gap: 12,
            padding: "12px 0 0",
            marginTop: index === 0 ? 8 : 12,
            borderTop: `1px solid ${LINE}`,
          }}
        >
          <span style={{ width: 14, flexShrink: 0, fontFamily: HEAD, fontSize: 13, fontWeight: 700, lineHeight: "20px" }}>
            {mark}
          </span>
          <span style={{ flex: 1, minWidth: 0, fontSize: 11.5, lineHeight: 1.65, color: MUTED }}>{item}</span>
        </div>
      ))}
    </div>
  );
}

export function DecisionBlock({ decision, t }) {
  return (
    <div data-pdf-block style={{ display: "flex", gap: 16, marginTop: 20 }}>
      <Column label={t("pdf_go")} items={decision.go} mark="+" />
      <Column label={t("pdf_stop")} items={decision.stop} mark="–" />
    </div>
  );
}