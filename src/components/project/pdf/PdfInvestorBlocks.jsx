import { GREEN, INK, Kicker, LINE, MUTED, Quote, SERIF, TwoColTable, labelStyle } from "@/components/project/pdf/PdfParts";

export function ChallengeBlock({ challenge, t }) {
  if (!challenge || !challenge.title) return null;

  const rows = [
    { left: t("pdf_challenge_hard"), right: challenge.hard, bold: true },
    { left: t("pdf_challenge_why"), right: challenge.why_not_everyone, bold: true },
    { left: t("pdf_challenge_how"), right: challenge.how, bold: true },
  ];

  return (
    <>
      <div data-pdf-block data-pdf-heading style={{ paddingTop: 46 }}>
        <Kicker>{t("pdf_challenge")}</Kicker>
        <p
          style={{
            fontFamily: SERIF,
            fontSize: 28,
            lineHeight: 1.25,
            color: INK,
            margin: "10px 0 0",
            paddingBottom: 16,
            borderBottom: `1.5px solid ${LINE}`,
          }}
        >
          {challenge.title}
        </p>
      </div>
      <TwoColTable rows={rows} leftWidth={210} />
      <Quote label={t("pdf_challenge_proof")} size={19}>
        {challenge.proof}
      </Quote>
    </>
  );
}

function Column({ label, items, mark, color }) {
  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      <p style={{ ...labelStyle, color, margin: 0, paddingBottom: 10, borderBottom: `1.5px solid ${LINE}` }}>{label}</p>
      {items.map((item, index) => (
        <div key={index} style={{ display: "flex", gap: 12, padding: "9px 0 0" }}>
          <span style={{ flexShrink: 0, color, fontSize: 14, fontWeight: 700, lineHeight: 1.65 }}>{mark}</span>
          <span style={{ flex: 1, minWidth: 0, fontSize: 13.5, lineHeight: 1.65, color: INK }}>{item}</span>
        </div>
      ))}
    </div>
  );
}

export function DecisionBlock({ decision, t }) {
  return (
    <div data-pdf-block style={{ paddingTop: 40 }}>
      <Kicker style={{ marginBottom: 16, color: MUTED }}>{t("pdf_decision")}</Kicker>
      <div style={{ display: "flex", gap: 32 }}>
        <Column label={t("pdf_go")} items={decision.go || []} mark="✓" color={GREEN} />
        <Column label={t("pdf_stop")} items={decision.stop || []} mark="✕" color={INK} />
      </div>
    </div>
  );
}