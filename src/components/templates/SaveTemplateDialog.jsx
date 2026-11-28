import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Bookmark } from "lucide-react";

export default function SaveTemplateDialog({ open, onOpenChange, t, context, onSaved }) {
  const [name, setName] = useState("");
  const [audience, setAudience] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName("");
      setAudience("");
    }
  }, [open]);

  const save = async () => {
    if (!name.trim() || saving) return;
    setSaving(true);
    const created = await base44.entities.BrainstormTemplate.create({
      name: name.trim(),
      context: context || "",
      target_audience: audience.trim(),
    });
    setSaving(false);
    onSaved(created);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-4 border-black rounded-none bg-white p-6 max-w-md shadow-[10px_10px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex items-start gap-3">
          <span className="bg-yellow-400 border-[3px] border-black p-2 flex-shrink-0">
            <Bookmark className="w-5 h-5" />
          </span>
          <div className="space-y-1">
            <DialogTitle className="text-xl font-black uppercase leading-tight">
              {t("tpl_dialog_title")}
            </DialogTitle>
            <DialogDescription className="font-bold text-sm text-black/60">
              {t("tpl_dialog_sub")}
            </DialogDescription>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="font-black text-xs uppercase block mb-1">{t("tpl_name")}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border-[3px] border-black p-2.5 font-bold text-sm focus:outline-none focus:shadow-[4px_4px_0px_0px_#facc15]"
            />
          </div>
          <div>
            <label className="font-black text-xs uppercase block mb-1">{t("tpl_audience")}</label>
            <input
              type="text"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder={t("tpl_audience_placeholder")}
              className="w-full border-[3px] border-black p-2.5 font-bold text-sm focus:outline-none focus:shadow-[4px_4px_0px_0px_#facc15]"
            />
          </div>
        </div>

        <div className="flex gap-3 flex-wrap pt-1">
          <button
            type="button"
            onClick={save}
            disabled={!name.trim() || saving}
            className="bg-green-400 border-4 border-black font-black uppercase px-5 py-2.5 text-sm transition-transform hover:translate-x-[2px] hover:translate-y-[2px] active:translate-x-[4px] active:translate-y-[4px] disabled:opacity-50"
            style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
          >
            {t("save")}
          </button>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="bg-white border-4 border-black font-black uppercase px-5 py-2.5 text-sm transition-transform hover:translate-x-[2px] hover:translate-y-[2px] active:translate-x-[4px] active:translate-y-[4px]"
            style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
          >
            {t("cancel")}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}