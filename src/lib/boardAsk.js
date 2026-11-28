import { base44 } from "@/api/base44Client";
import { BOARD_SEATS, getCharacter } from "@/lib/board";
import { languageName } from "@/lib/ai";

export const createBoardMessage = (sessionId, seatDef, character, role, content) =>
  base44.entities.BoardMessage.create({
    session_id: sessionId,
    seat: seatDef.id,
    character: character.name,
    role,
    content,
  });

export const askManager = async ({ session, seatDef, character, roles, text, history, language, t }) => {
  const others = BOARD_SEATS.filter((seat) => seat.id !== seatDef.id)
    .map(
      (seat) =>
        `${t(seat.labelKey)} (${getCharacter(seat.id, roles).name}): ${
          session[seat.sectionField] || "no entry yet"
        }`
    )
    .join("\n\n");

  const thread = history
    .map((message) => `${message.role === "user" ? "FOUNDER" : message.character}: ${message.content}`)
    .join("\n\n");

  return base44.integrations.Core.InvokeLLM({
    prompt: `You are ${character.name}, one of three managers on the board of a digital product project. Your seat: ${t(seatDef.labelKey)}.

YOUR THINKING STYLE: ${character.style}

PROJECT
Name: ${session.idea_title}
What it does: ${session.idea_description || "-"}
Target audience: ${session.target_audience || "-"}
Ideal buyer: ${session.ideal_buyer || "-"}
Price level: ${session.price_level || "-"}
Monetization: ${session.monetization || "-"}
Competition: ${session.competition || "-"}
Market gap: ${session.market_gap || "-"}
Launch cost: ${session.cost_estimate ?? "-"} CZK, first year profit potential: ${session.profit_potential ?? "-"} CZK
Best sales channel: ${session.best_sales_channel || "-"}

PROJECT CONSTITUTION (already agreed by the board, binding):
${session.board_master || "not written yet"}

YOUR OWN SECTION of the shared document (you are the only one who writes here):
${session[seatDef.sectionField] || "empty"}

OTHER SEATS (read only, never edit their sections):
${others}

CONVERSATION SO FAR:
${thread || "(none)"}

FOUNDER'S NEW MESSAGE:
${text}

RULES
- Answer as ${character.name}, in ${languageName(language)}. Direct, concrete, opinionated. No fluff, no yes-man. Push back where the founder is wrong and say what you would do instead.
- Use the numbers and decisions already on the board. If you disagree with the constitution, say so explicitly and propose the change.
- Keep the reply short: at most 5 short paragraphs or a tight list.
- Then rewrite YOUR OWN section: a compact summary of this project from your seat (decisions, numbers, commitments, risks, next actions). Keep everything still valid, refine it, add what this conversation produced. Short bullet lines, max 12 lines, no preamble, no markdown headers.

Return JSON { reply, section }.`,
    response_json_schema: {
      type: "object",
      properties: {
        reply: { type: "string" },
        section: { type: "string" }
      }
    }
  });
};

// One full board turn: stores the founder's message, asks the manager, stores the reply.
export const runManagerTurn = async ({ onUserMessage, ...params }) => {
  const userMessage = await createBoardMessage(
    params.session.id,
    params.seatDef,
    params.character,
    "user",
    params.text
  );
  if (onUserMessage) onUserMessage(userMessage);

  const result = await askManager(params);

  const managerMessage = await createBoardMessage(
    params.session.id,
    params.seatDef,
    params.character,
    "manager",
    result.reply
  );

  return { ...result, userMessage, managerMessage };
};