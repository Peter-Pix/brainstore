import { useEffect, useState } from "react";
import { MessageSquare, Pencil, Save, X } from "lucide-react";

export default function BoardManagerCard({ seat, character, content, isActive, t, onSaveNote, onDiscuss }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(content || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(content || "");
  }, [content]);

  const hasContent = Boolean(content && content.trim());

  const handleSave = async () => {
    setSaving(true);
    await onSaveNote(draft.trim());
    setSaving(false);
    setEditing(false);
  };

  return (
    <div
      className="border-4 border-black bg-white flex flex-col"
      style={{
        boxShadow: isActive ? "8px 8px 0px 0px rgba(0,0,0,1)" : "5px 5px 0px 0px rgba(0,0,0,1)",
      }}
    >
      <div className={`${seat.accent} border-b-4 border-black p-3.5 space-y-1.5`}>
        <div className="flex items-center justify-between gap-2">
          <p className="font-black uppercase text-xs leading-tight">{t(seat.labelKey)}</p>
          <span
            className={`border-2 border-black font-black uppercase text-[9px] px-2 py-0.5 flex-shrink-0 ${
              hasContent ? "bg-green-400 text-black" : "bg-white text-black/60"
            }`}
          >
            {hasContent ? t("board_note_ready") : t("board_note_waiting")}
          </span>
        </div>
        <p className="font-black text-sm leading-tight">{character.name}</p>
        {character.tag && <p className="font-bold text-[11px] text-black/70 leading-tight">{character.tag}</p>}
      </div>

      <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
        {editing ? (
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="w-full border-[3px] border-black p-2.5 font-bold text-xs leading-relaxed min-h-[180px] resize-y focus:outline-none focus:bg-yellow-50"
          />
        ) : (
          <div className="bg-gray-50 border-[2.5px] border-black/15 p-3 min-h-[160px] max-h-64 overflow-y-auto">
            {hasContent ? (
              <p className="font-bold text-xs leading-relaxed whitespace-pre-wrap text-black/90">{content}</p>
            ) : (
              <p className="font-bold text-xs text-black/40">{t("board_section_empty")}</p>
            )}
          </div>
        )}

        <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
          {editing ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="bg-green-400 border-[3px] border-black font-black uppercase text-[10px] px-2.5 py-1.5 inline-flex items-center gap-1 disabled:opacity-50"
              >
                <Save className="w-3 h-3" /> {t("board_note_save")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraft(content || "");
                  setEditing(false);
                }}
                className="bg-white border-[3px] border-black font-black uppercase text-[10px] px-2 py-1.5 inline-flex items-center gap-1"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="bg-white hover:bg-gray-100 border-[3px] border-black font-black uppercase text-[10px] px-2.5 py-1.5 inline-flex items-center gap-1"
            >
              <Pencil className="w-3 h-3" /> {t("board_note_edit")}
            </button>
          )}

          <button
            type="button"
            onClick={onDiscuss}
            className={`${isActive ? "bg-black text-white" : "bg-white hover:bg-yellow-300"} border-[3px] border-black font-black uppercase text-[10px] px-2.5 py-1.5 inline-flex items-center gap-1`}
          >
            <MessageSquare className="w-3 h-3" /> {t("board_note_discuss")}
          </button>
        </div>
      </div>
    </div>
  );
}