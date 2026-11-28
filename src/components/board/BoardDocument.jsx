import { useEffect, useState } from "react";
import { Loader2, Save, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { BOARD_SEATS, DEFAULT_ROLES, getCharacter } from "@/lib/board";
import { buildConstitution } from "@/lib/boardConstitution";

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

  const hasMaster = Boolean(session.board_master || draft);

  return (
    <div className="space-y-6">
      <div className="border-4 border-black bg-white" style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}>
        <div className="bg-yellow-400 border-b-4 border-black p-4">
          <p className="font-black uppercase text-lg">{t("board_master_title")}</p>
          <p className="font-bold text-xs text-black/70">{t("board_master_sub")}</p>
        </div>
        <div className="p-4 space-y-3">
          {hasMaster ? (
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="w-full border-[3px] border-black p-3 font-bold text-sm leading-relaxed min-h-[240px] resize-y focus:outline-none focus:shadow-[4px_4px_0px_0px_#facc15]"
            />
          ) : (
            <p className="font-bold text-sm text-black/50">{t("board_master_empty")}</p>
          )}

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={generateMaster}
              disabled={generating}
              className="bg-black text-white border-4 border-black font-black uppercase text-xs px-4 py-2.5 flex items-center gap-2 disabled:opacity-50"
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
                className="bg-green-400 border-4 border-black font-black uppercase text-xs px-4 py-2.5 flex items-center gap-2 disabled:opacity-50"
                style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
              >
                <Save className="w-4 h-4" /> {t("board_master_save")}
              </button>
            )}
            <p className="font-bold text-[11px] text-black/40 max-w-xs">{t("board_master_hint")}</p>
          </div>
        </div>
      </div>

      <div>
        <p className="font-black uppercase text-sm mb-2">{t("board_sections")}</p>
        <div className="grid md:grid-cols-3 gap-4">
          {BOARD_SEATS.map((seat) => {
            const character = getCharacter(seat.id, roles);
            const content = session[seat.sectionField];
            return (
              <button
                key={seat.id}
                type="button"
                onClick={() => onSelectSeat(seat.id)}
                className={`text-left border-4 border-black p-4 ${seat.accent}`}
                style={{
                  boxShadow:
                    activeSeat === seat.id
                      ? "8px 8px 0px 0px rgba(0,0,0,1)"
                      : "4px 4px 0px 0px rgba(0,0,0,1)",
                }}
              >
                <p className="font-black uppercase text-xs">{t(seat.labelKey)}</p>
                <p className="font-bold text-[11px] text-black/60 mb-2">{character.name}</p>
                <div className="bg-white border-[3px] border-black p-3 max-h-40 overflow-y-auto">
                  {content ? (
                    <p className="font-bold text-xs leading-relaxed whitespace-pre-wrap">{content}</p>
                  ) : (
                    <p className="font-bold text-xs text-black/40">{t("board_section_empty")}</p>
                  )}
                </div>
                <p className="font-bold text-[10px] text-black/50 mt-2">
                  {t("board_section_only").replace("{name}", character.name)}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}