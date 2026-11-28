import { ACCENT, HEAD, INK, Kicker, LINE, MUTED, SURFACE, labelStyle } from "@/components/project/pdf/PdfParts";

export function ChallengeBlock({ challenge, t }) {
  if (!challenge || !challenge.title) return null;

  return (
    <div
      data-pdf-block
      style={{
        background: INK,
        color: "#ffffff",
        padding: "26px 30px 24px",
        marginTop: 22,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <Kicker color={ACCENT}>{t("pdf_challenge")}</Kicker>
      </div>
      <p
        style={{
          fontFamily: HEAD,
          fontSize: 18,
          lineHeight: 1.3,
          fontWeight: 700,
          color: "#ffffff",
          margin: "8px 0 0",
        }}
      >
        {challenge.title}
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginTop: 16 }}>
        <div>
          {challenge.hard && (
            <div>
              <p style={{ ...labelStyle, color: ACCENT, margin: 0 }}>{t("pdf_challenge_hard")}</p>
              <p style={{ fontSize: 11.5, lineHeight: 1.65, color: "rgba(255,255,255,0.88)", margin: "4px 0 0" }}>
                {challenge.hard}
              </p>
            </div>
          )}
          {challenge.why_not_everyone && (
            <div style={{ marginTop: 14 }}>
              <p style={{ ...labelStyle, color: ACCENT, margin: 0 }}>{t("pdf_challenge_why")}</p>
              <p style={{ fontSize: 11.5, lineHeight: 1.65, color: "rgba(255,255,255,0.88)", margin: "4px 0 0" }}>
                {challenge.why_not_everyone}
              </p>
            </div>
          )}
        </div>

        <div>
          {challenge.how && (
            <div>
              <p style={{ ...labelStyle, color: ACCENT, margin: 0 }}>{t("pdf_challenge_how")}</p>
              <p style={{ fontSize: 11.5, lineHeight: 1.65, color: "rgba(255,255,255,0.88)", margin: "4px 0 0" }}>
                {challenge.how}
              </p>
            </div>
          )}
          {challenge.proof && (
            <div
              style={{
                background: ACCENT,
                color: INK,
                padding: "12px 16px 14px",
                marginTop: 14,
                boxSizing: "border-box",
              }}
            >
              <p style={{ ...labelStyle, color: "rgba(0,0,0,0.65)", margin: 0 }}>{t("pdf_challenge_proof")}</p>
              <p
                style={{
                  fontFamily: HEAD,
                  fontSize: 12.5,
                  lineHeight: 1.45,
                  fontWeight: 700,
                  margin: "4px 0 0",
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
        background: SURFACE,
        padding: "18px 20px 20px",
        borderTop: `3px solid ${accent ? ACCENT : INK}`,
        boxSizing: "border-box",
      }}
    >
      <p style={{ ...labelStyle, color: INK, margin: 0 }}>{label}</p>
      {items.map((item, index) => (
        <div
          key={index}
          style={{
            display: "flex",
            gap: 12,
            alignItems: "flex-start",
            padding: "10px 0 0",
            marginTop: index === 0 ? 8 : 10,
            borderTop: `1px solid ${LINE}`,
          }}
        >
          <span
            style={{
              width: 18,
              height: 18,
              borderRadius: "50%",
              background: accent ? ACCENT : "#e4e4e1",
              color: INK,
              flexShrink: 0,
              fontFamily: HEAD,
              fontSize: 11,
              fontWeight: 700,
              lineHeight: "18px",
              textAlign: "center",
              marginTop: 2,
            }}
          >
            {mark}
          </span>
          <span style={{ flex: 1, minWidth: 0, fontSize: 11.5, lineHeight: 1.6, color: INK }}>{item}</span>
        </div>
      ))}
    </div>
  );
}

export function DecisionBlock({ decision, t }) {
  return (
    <div data-pdf-block style={{ display: "flex", gap: 16, marginTop: 18 }}>
      <Column label={t("pdf_go")} items={decision.go || []} mark="✓" accent />
      <Column label={t("pdf_stop")} items={decision.stop || []} mark="✕" />
    </div>
  );
}