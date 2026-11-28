import { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { BOARD_SEATS, DEFAULT_ROLES, getCharacter, getSeat } from "@/lib/board";

const languageName = (language) =>
  language === "cs" ? "Czech" : language === "pl" ? "Polish" : "English";

export default function BoardChat({ session, seat, character, t, language, onUpdate }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  const seatDef = getSeat(seat);
  const roles = { ...DEFAULT_ROLES, ...(session.board_roles || {}) };

  useEffect(() => {
    base44.entities.BoardMessage.filter(
      { session_id: session.id, seat },
      { sort: "created_date", limit: 100 }
    ).then((page) => setMessages(page.items || []));
  }, [session.id, seat]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages, sending]);

  const send = async () => {
    const text = input.trim();
    if (!text || sending) return;

    setSending(true);
    setInput("");
    try {
      const userMessage = await base44.entities.BoardMessage.create({
        session_id: session.id,
        seat,
        character: character.name,
        role: "user",
        content: text,
      });
      const thread = [...messages, userMessage];
      setMessages(thread);

      const others = BOARD_SEATS.filter((s) => s.id !== seat)
        .map(
          (s) =>
            `${t(s.labelKey)} (${getCharacter(s.id, roles).name}): ${
              session[s.sectionField] || "no entry yet"
            }`
        )
        .join("\n\n");

      const history = thread
        .slice(-14)
        .map((message) => `${message.role === "user" ? "FOUNDER" : message.character}: ${message.content}`)
        .join("\n\n");

      const result = await base44.integrations.Core.InvokeLLM({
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
${history}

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

      const managerMessage = await base44.entities.BoardMessage.create({
        session_id: session.id,
        seat,
        character: character.name,
        role: "manager",
        content: result.reply,
      });
      setMessages((prev) => [...prev, managerMessage]);
      if (result.section) await onUpdate({ [seatDef.sectionField]: result.section });
    } catch (error) {
      toast.error(t("board_error"));
    }
    setSending(false);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <p className="font-black uppercase text-sm">
          {t("board_chat_title")} · {character.name}
        </p>
        <p className="font-bold text-[11px] text-black/50">{character.tag}</p>
      </div>

      <div className="border-[3px] border-black bg-gray-50 p-3 h-[380px] overflow-y-auto space-y-3">
        {messages.length === 0 && !sending && (
          <p className="font-bold text-sm text-black/40">{t("board_chat_empty")}</p>
        )}
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] border-[3px] border-black p-3 ${
                message.role === "user" ? "bg-yellow-400" : "bg-white"
              }`}
            >
              {message.role === "manager" && (
                <p className="font-black text-[10px] uppercase mb-1">{message.character}</p>
              )}
              <p className="font-bold text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex items-center gap-2 font-black text-xs uppercase text-black/50">
            <Loader2 className="w-4 h-4 animate-spin" /> {t("board_chat_thinking")}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="flex gap-2 items-stretch">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          placeholder={t("board_chat_placeholder")}
          className="flex-1 border-[3px] border-black p-3 font-bold text-sm min-h-[64px] resize-y focus:outline-none focus:shadow-[4px_4px_0px_0px_#facc15]"
        />
        <button
          type="button"
          onClick={send}
          disabled={sending || !input.trim()}
          className="bg-black text-white border-4 border-black font-black uppercase text-xs px-4 flex items-center gap-2 disabled:opacity-40"
        >
          <Send className="w-4 h-4" /> {t("board_chat_send")}
        </button>
      </div>
    </div>
  );
}