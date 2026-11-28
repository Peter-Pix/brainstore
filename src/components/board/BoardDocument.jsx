import { useEffect, useState } from "react";
import { CheckCircle2, FileText, Loader2, Save, Sparkles, Users } from "lucide-react";
import { toast } from "sonner";
import { BOARD_SEATS, DEFAULT_ROLES, getCharacter } from "@/lib/board";
import { buildConstitution } from "@/lib/boardConstitution";
import BoardManagerCard from "@/components/board/BoardManagerCard";

export default function BoardDocument({ session, t, language, onUpdate, activeSeat, onSelectSeat }) {
  const roles = { ...DEFAULT_ROLES, ...(session.board_roles || {}) };
  const [draft, setDraft] = useState(session.board_master || "");
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(session.board_master || "");
  }, [session.board_master]);

  const generateMaster = async () => {
    setGenerating(true);
    try {
      const master = await buildConstitution({ session, roles, t, language });
      setDraft(master);
      await onUpdate({ board_master: master });
      toast.success(t("board_master_saved"));
    } catch (error) {
      toast.error(t("board_master_generating"));
    }
    setGenerating(false);
  };

  const saveMaster = async () => {
    setSaving(true);
    await onUpdate({ board_master: draft });
    setSaving(false);
    toast.success(t("board_master_saved"));
  };

  const saveSeatNote = async (field, value) => {
    await onUpdate({ [field]: value });
    toast.success(t("board_note_saved"));
  };

  const hasMaster = Boolean(session.board_master || draft);
  const isDirty = draft !== (session.board_master || "");
  const readySeats = BOARD_SEATS.filter((seat) => Boolean(session[seat.sectionField]?.trim())).length;

  return (
    <div className="space-y-6">
      {/* Board Dashboard Header & Status Strip */}
      <div
        className="border-4 border-black bg-white p-5 space-y-4"
        style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
      >
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <p className="font-black uppercase text-xl">{t("board_dash_title")}</p>
            <p className="font-bold text-xs text-black/60 mt-0.5">{t("board_dash_sub")}</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="border-[3px] border-black bg-yellow-400 font-black uppercase text-[11px] px-3 py-1.5 inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> {readySeats}/3 {t("board_dash_seats_ready")}
            </span>
            <span
              className={`border-[3px] border-black font-black uppercase text-[11px] px-3 py-1.5 inline-flex items-center gap-1.5 ${
                session.board_master ? "bg-green-400" : "bg-white text-black/60"
              }`}
            >
              {session.board_master ? <CheckCircle2 className="w-3.5 h-3.5" /> : <FileText className="w-3.5 h-3.5" />}
              {session.board_master ? t("board_dash_constitution_ready") : t("board_dash_constitution_empty")}
            </span>
            {isDirty && (
              <span className="border-[3px] border-black bg-pink-400 font-black uppercase text-[11px] px-3 py-1.5">
                {t("board_dash_unsaved")}
              </span>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 pt-1">
          {BOARD_SEATS.map((seat) => {
            const character = getCharacter(seat.id, roles);
            return (
              <BoardManagerCard
                key={seat.id}
                seat={seat}
                character={character}
                content={session[seat.sectionField]}
                isActive={activeSeat === seat.id}
                t={t}
                onSaveNote={(val) => saveSeatNote(seat.sectionField, val)}
                onDiscuss={() => onSelectSeat(seat.id, true)}
              />
            );
          })}
        </div>
      </div>

      {/* Project Constitution Control Panel */}
      <div className="border-4 border-black bg-white" style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}>
        <div className="bg-yellow-400 border-b-4 border-black p-4 flex items-center justify-between gap-3 flex-wrap">
          <div>
            <p className="font-black uppercase text-lg">{t("board_master_title")}</p>
            <p className="font-bold text-xs text-black/70">{t("board_master_sub")}</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={generateMaster}
              disabled={generating}
              className="bg-black text-white border-4 border-black font-black uppercase text-xs px-4 py-2 flex items-center gap-2 disabled:opacity-50"
              style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
            >
              {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {generating
                ? t("board_master_generating")
                : session.board_master
                ? t("board_master_regenerate")
                : t("board_master_generate")}
            </button>
            {hasMaster && (
              <button
                type="button"
                onClick={saveMaster}
                disabled={saving}
                className="bg-green-400 border-4 border-black font-black uppercase text-xs px-4 py-2 flex items-center gap-2 disabled:opacity-50"
                style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
              >
                <Save className="w-4 h-4" /> {t("board_master_save")}
              </button>
            )}
          </div>
        </div>
        <div className="p-4 space-y-3">
          {hasMaster ? (
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="w-full border-[3px] border-black p-3 font-bold text-sm leading-relaxed min-h-[220px] resize-y focus:outline-none focus:shadow-[4px_4px_0px_0px_#facc15]"
            />
          ) : (
            <p className="font-bold text-sm text-black/50">{t("board_master_empty")}</p>
          )}
          <p className="font-bold text-[11px] text-black/50">{t("board_master_hint")}</p>
        </div>
      </div>
    </div>
  );
}