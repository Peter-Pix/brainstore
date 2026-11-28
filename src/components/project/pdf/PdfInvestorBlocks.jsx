import { ACCENT, HEAD, INK, Kicker, LINE, PAPER, SHADOW_MD, SHADOW_SM, SURFACE, labelStyle } from "@/components/project/pdf/PdfParts";

export function ChallengeBlock({ challenge, t }) {
  if (!challenge || !challenge.title) return null;

  return (
    <div
      data-pdf-block
      style={{
        background: INK,
        color: "#ffffff",
        border: `3px solid ${INK}`,
        boxShadow: `6px 6px 0px ${ACCENT}`,
        padding: "28px 30px 26px",
        marginTop: 28,
        boxSizing: "border-box",
      }}
    >
      <Kicker color={ACCENT}>{t("pdf_challenge")}</Kicker>
      <p
        style={{
          fontFamily: HEAD,
          fontSize: 21,
          lineHeight: 1.3,
          fontWeight: 700,
          color: "#ffffff",
          margin: "8px 0 0",
        }}
      >
        {challenge.title}
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26, marginTop: 20 }}>
        <div>
          {challenge.hard && (
            <div>
              <p style={{ ...labelStyle, color: ACCENT, margin: 0 }}>{t("pdf_challenge_hard")}</p>
              <p style={{ fontSize: 13.5, lineHeight: 1.7, color: "rgba(255,255,255,0.9)", margin: "6px 0 0" }}>
                {challenge.hard}
              </p>
            </div>
          )}
          {challenge.why_not_everyone && (
            <div style={{ marginTop: 18 }}>
              <p style={{ ...labelStyle, color: ACCENT, margin: 0 }}>{t("pdf_challenge_why")}</p>
              <p style={{ fontSize: 13.5, lineHeight: 1.7, color: "rgba(255,255,255,0.9)", margin: "6px 0 0" }}>
                {challenge.why_not_everyone}
              </p>
            </div>
          )}
        </div>

        <div>
          {challenge.how && (
            <div>
              <p style={{ ...labelStyle, color: ACCENT, margin: 0 }}>{t("pdf_challenge_how")}</p>
              <p style={{ fontSize: 13.5, lineHeight: 1.7, color: "rgba(255,255,255,0.9)", margin: "6px 0 0" }}>
                {challenge.how}
              </p>
            </div>
          )}
          {challenge.proof && (
            <div
              style={{
                background: ACCENT,
                color: INK,
                padding: "14px 18px 16px",
                marginTop: 18,
                boxSizing: "border-box",
              }}
            >
              <p style={{ ...labelStyle, color: "rgba(0,0,0,0.68)", margin: 0 }}>{t("pdf_challenge_proof")}</p>
              <p
                style={{
                  fontFamily: HEAD,
                  fontSize: 14,
                  lineHeight: 1.5,
                  fontWeight: 700,
                  margin: "6px 0 0",
                  color: INK,
                }}
              >
                {challenge.proof}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Column({ label, items, mark, accent }) {
  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        background: PAPER,
        border: `2.5px solid ${INK}`,
        boxShadow: SHADOW_SM,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          background: accent ? ACCENT : SURFACE,
          borderBottom: `2.5px solid ${INK}`,
          padding: "12px 18px",
        }}
      >
        <p style={{ ...labelStyle, color: INK, margin: 0 }}>{label}</p>
      </div>
      <div style={{ padding: "8px 18px 18px" }}>
        {items.map((item, index) => (
          <div
            key={index}
            style={{
              display: "flex",
              gap: 12,
              alignItems: "flex-start",
              padding: "12px 0 0",
              marginTop: index === 0 ? 4 : 12,
              borderTop: index === 0 ? "none" : `1.5px solid ${LINE}`,
            }}
          >
            <span
              style={{
                width: 22,
                height: 22,
                background: accent ? ACCENT : SURFACE,
                border: `2px solid ${INK}`,
                color: INK,
                flexShrink: 0,
                fontFamily: HEAD,
                fontSize: 12,
                fontWeight: 700,
                lineHeight: "18px",
                textAlign: "center",
                marginTop: 2,
                boxSizing: "border-box",
              }}
            >
              {mark}
            </span>
            <span style={{ flex: 1, minWidth: 0, fontSize: 13.5, lineHeight: 1.65, color: INK }}>{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DecisionBlock({ decision, t }) {
  return (
    <div data-pdf-block style={{ display: "flex", gap: 18, marginTop: 22 }}>
      <Column label={t("pdf_go")} items={decision.go || []} mark="✓" accent />
      <Column label={t("pdf_stop")} items={decision.stop || []} mark="✕" />
    </div>
  );
}