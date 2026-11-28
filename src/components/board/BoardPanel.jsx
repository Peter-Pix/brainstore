import { useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { BOARD_CHARACTERS, BOARD_SEATS, DEFAULT_ROLES, getCharacter } from "@/lib/board";
import { runManagerTurn } from "@/lib/boardAsk";
import { refreshConstitution } from "@/lib/boardConstitution";
import BoardChat from "@/components/board/BoardChat";
import BoardDocument from "@/components/board/BoardDocument";

export default function BoardPanel({ session, t, language, onUpdate }) {
  const [seat, setSeat] = useState("growth");
  const [askingAll, setAskingAll] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const chatRef = useRef(null);

  const selectSeat = (seatId, scrollToChat = false) => {
    setSeat(seatId);
    if (scrollToChat) {
      chatRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const roles = { ...DEFAULT_ROLES, ...(session.board_roles || {}) };
  const character = getCharacter(seat, roles);

  const changeCharacter = async (id) => {
    await onUpdate({ board_roles: { ...roles, [seat]: id } });
  };

  const askAll = async (text) => {
    setAskingAll(true);
    try {
      for (const seatDef of BOARD_SEATS) {
        // Read the project again so each manager answers with what the previous seats just wrote.
        const fresh = await base44.entities.IdeaSession.get(session.id);
        const freshRoles = { ...DEFAULT_ROLES, ...(fresh.board_roles || {}) };
        const member = getCharacter(seatDef.id, freshRoles);
        const page = await base44.entities.BoardMessage.filter(
          { session_id: session.id, seat: seatDef.id },
          { sort: "created_date", limit: 100 }
        );

        const result = await runManagerTurn({
          session: fresh,
          seatDef,
          character: member,
          roles: freshRoles,
          text,
          history: (page.items || []).slice(-14),
          language,
          t,
        });

        if (result.section) await onUpdate({ [seatDef.sectionField]: result.section });
      }
      // All three entries are current now, so the constitution follows them.
      const master = await refreshConstitution({ sessionId: session.id, t, language });
      await onUpdate({ board_master: master });
      setRefreshKey((key) => key + 1);
      toast.success(t("board_ask_all_done"));
    } catch (error) {
      toast.error(t("board_error"));
    }
    setAskingAll(false);
  };

  return (
    <div className="space-y-6">
      <BoardDocument
        session={session}
        t={t}
        language={language}
        onUpdate={onUpdate}
        activeSeat={seat}
        onSelectSeat={selectSeat}
      />

      <div
        ref={chatRef}
        className="border-4 border-black bg-white p-5 space-y-4"
        style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
      >
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex gap-2 flex-wrap">
            {BOARD_SEATS.map((s) => {
              const member = getCharacter(s.id, roles);
              const active = seat === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSeat(s.id)}
                  aria-pressed={active}
                  className={`border-4 border-black font-black uppercase text-[11px] px-3 py-2 text-left ${
                    active ? s.accent : "bg-white hover:bg-gray-50"
                  }`}
                  style={{ boxShadow: active ? "4px 4px 0px 0px rgba(0,0,0,1)" : "none" }}
                >
                  {t(s.labelKey)}
                  <span className="block font-bold text-[10px] normal-case tracking-normal text-black/60">
                    {member.name}
                  </span>
                </button>
              );
            })}
          </div>

          <label className="flex items-center gap-2">
            <span className="font-black text-[10px] uppercase">{t("board_character")}</span>
            <select
              value={roles[seat]}
              onChange={(e) => changeCharacter(e.target.value)}
              className="border-[3px] border-black bg-white font-bold text-xs p-2 focus:outline-none"
            >
              {BOARD_CHARACTERS[seat].map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <BoardChat
          key={`${seat}-${refreshKey}`}
          session={session}
          seat={seat}
          character={character}
          t={t}
          language={language}
          onUpdate={onUpdate}
          onAskAll={askAll}
          askingAll={askingAll}
        />
      </div>
    </div>
  );
}