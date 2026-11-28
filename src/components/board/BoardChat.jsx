import { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Send, Users } from "lucide-react";
import { toast } from "sonner";
import { DEFAULT_ROLES, getSeat } from "@/lib/board";
import { askManager } from "@/lib/boardAsk";

export default function BoardChat({ session, seat, character, t, language, onUpdate, onAskAll, askingAll }) {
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
  }, [messages, sending, askingAll]);

  const send = async () => {
    const text = input.trim();
    if (!text || sending || askingAll) return;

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
      setMessages((prev) => [...prev, userMessage]);

      const result = await askManager({
        session,
        seatDef,
        character,
        roles,
        text,
        history: messages.slice(-14),
        language,
        t,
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

  const askAll = () => {
    const text = input.trim();
    if (!text || sending || askingAll) return;
    setInput("");
    onAskAll(text);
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
        {messages.length === 0 && !sending && !askingAll && (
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
        {(sending || askingAll) && (
          <div className="flex items-center gap-2 font-black text-xs uppercase text-black/50">
            <Loader2 className="w-4 h-4 animate-spin" />
            {askingAll ? t("board_asking") : t("board_chat_thinking")}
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
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={send}
            disabled={sending || askingAll || !input.trim()}
            className="bg-black text-white border-4 border-black font-black uppercase text-[11px] px-3 py-2 flex items-center justify-center gap-2 disabled:opacity-40"
          >
            <Send className="w-4 h-4" /> {t("board_chat_send")}
          </button>
          <button
            type="button"
            onClick={askAll}
            disabled={sending || askingAll || !input.trim()}
            className="bg-yellow-400 border-4 border-black font-black uppercase text-[11px] px-3 py-2 flex items-center justify-center gap-2 disabled:opacity-40"
          >
            <Users className="w-4 h-4" /> {t("board_ask_all")}
          </button>
        </div>
      </div>
    </div>
  );
}