import { useState } from "react";
import { BOARD_CHARACTERS, BOARD_SEATS, DEFAULT_ROLES, getCharacter } from "@/lib/board";
import BoardChat from "@/components/board/BoardChat";
import BoardDocument from "@/components/board/BoardDocument";

export default function BoardPanel({ session, t, language, onUpdate }) {
  const [seat, setSeat] = useState("growth");
  const roles = { ...DEFAULT_ROLES, ...(session.board_roles || {}) };
  const character = getCharacter(seat, roles);

  const changeCharacter = async (id) => {
    await onUpdate({ board_roles: { ...roles, [seat]: id } });
  };

  return (
    <div className="space-y-6">
      <BoardDocument
        session={session}
        t={t}
        language={language}
        onUpdate={onUpdate}
        activeSeat={seat}
        onSelectSeat={setSeat}
      />

      <div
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
          key={seat}
          session={session}
          seat={seat}
          character={character}
          t={t}
          language={language}
          onUpdate={onUpdate}
        />
      </div>
    </div>
  );
}