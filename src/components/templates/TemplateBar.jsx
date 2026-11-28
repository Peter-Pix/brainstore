import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Bookmark, Plus, X } from "lucide-react";
import { toast } from "sonner";
import SaveTemplateDialog from "@/components/templates/SaveTemplateDialog";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

export default function TemplateBar({ t, currentInput, onApply }) {
  const [templates, setTemplates] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    base44.entities.BrainstormTemplate.list("-created_date", 50).then(setTemplates);
  }, []);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await base44.entities.BrainstormTemplate.delete(deleteTarget.id);
    setTemplates((prev) => prev.filter((tpl) => tpl.id !== deleteTarget.id));
    setDeleteTarget(null);
    toast.success(t("tpl_deleted"));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <p className="font-black text-xs uppercase flex items-center gap-1.5">
          <Bookmark className="w-3.5 h-3.5" /> {t("tpl_title")}
        </p>
        <button
          type="button"
          onClick={() => setDialogOpen(true)}
          className="bg-yellow-400 border-[3px] border-black font-black uppercase text-[11px] px-3 py-1.5 flex items-center gap-1 transition-transform hover:translate-x-[1px] hover:translate-y-[1px]"
          style={{ boxShadow: "3px 3px 0px 0px rgba(0,0,0,1)" }}
        >
          <Plus className="w-3.5 h-3.5" /> {t("tpl_save")}
        </button>
      </div>

      {templates.length === 0 ? (
        <p className="font-bold text-xs text-black/40">{t("tpl_empty")}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {templates.map((tpl) => (
            <div key={tpl.id} className="flex items-stretch border-[3px] border-black bg-white">
              <button
                type="button"
                onClick={() => onApply(tpl)}
                title={tpl.context || tpl.name}
                className="px-3 py-1.5 font-black text-[11px] uppercase hover:bg-blue-400 max-w-[220px] truncate"
              >
                {tpl.name}
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(tpl)}
                aria-label={t("delete")}
                className="px-2 border-l-[3px] border-black hover:bg-red-400"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <SaveTemplateDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        t={t}
        context={currentInput}
        onSaved={(template) => {
          setTemplates((prev) => [template, ...prev]);
          toast.success(t("tpl_saved"));
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={t("tpl_confirm_delete")}
        description={t("tpl_confirm_delete_sub")}
        confirmLabel={t("delete")}
        cancelLabel={t("cancel")}
        onConfirm={confirmDelete}
      />
    </div>
  );
}