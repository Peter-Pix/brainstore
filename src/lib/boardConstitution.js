import { base44 } from "@/api/base44Client";
import { BOARD_SEATS, DEFAULT_ROLES, getCharacter } from "@/lib/board";
import { languageName } from "@/lib/ai";

const HEADINGS = {
  cs: "1) Zákazník a bolest, kterou řešíme, 2) Nabídka, cena a monetizace, 3) Positioning a pravidla komunikace, 4) Technické zásady a rozsah první verze, 5) Rizika a guardrails, 6) Otevřené otázky, 7) Metriky úspěchu",
  pl: "1) Klient i ból, który rozwiązujemy, 2) Oferta, cena i monetyzacja, 3) Pozycjonowanie i zasady komunikacji, 4) Zasady techniczne i zakres pierwszej wersji, 5) Ryzyka i guardrails, 6) Otwarte pytania, 7) Metryki sukcesu",
  en: "1) Customer and the pain we solve, 2) Offer, price and monetization, 3) Positioning and messaging rules, 4) Technical principles and scope of the first version, 5) Risks and guardrails, 6) Open questions, 7) Success metrics",
};

// The constitution is derived from the current note of every seat, so it always
// reflects where the board conversation actually stands.
export const buildConstitution = async ({ session, roles, t, language }) => {
  const sections = BOARD_SEATS.map(
    (seat) =>
      `${t(seat.labelKey)} (${getCharacter(seat.id, roles).name}):\n${
        session[seat.sectionField] || "no entry yet"
      }`
  ).join("\n\n");

  const result = await base44.integrations.Core.InvokeLLM({
    prompt: `You are the chair of a three-seat board (sales and marketing, technology and product, opposition and risk) for a digital product. Write the project constitution in ${languageName(language)}: the binding document every later decision, sales text, roadmap and technical choice must follow.

PROJECT
Name: ${session.idea_title}
What it does: ${session.idea_description || "-"}
Target audience: ${session.target_audience || "-"}
Price level: ${session.price_level || "-"}
Monetization: ${session.monetization || "-"}

BOARD NOTES (current entry of each seat)
${sections}

RULES
- Keep only what the seats actually wrote. Never invent numbers they did not give.
- Where the seats disagree, state the open question and the recommended resolution.
- Max 500 words, plain text, no markdown symbols. Use exactly these headings, written in ${languageName(language)}: ${HEADINGS[language] || HEADINGS.en}.
- Format: each heading on its own line, then 2-5 short lines under it. No preamble.

Return JSON { master }.`,
    response_json_schema: {
      type: "object",
      properties: { master: { type: "string" } },
    },
  });

  return result.master || "";
};

// Reads the project again, so the constitution is built from the notes that were
// just saved, including the ones written a moment ago by the other seats.
export const refreshConstitution = async ({ sessionId, t, language }) => {
  const fresh = await base44.entities.IdeaSession.get(sessionId);
  const roles = { ...DEFAULT_ROLES, ...(fresh.board_roles || {}) };
  return buildConstitution({ session: fresh, roles, t, language });
};