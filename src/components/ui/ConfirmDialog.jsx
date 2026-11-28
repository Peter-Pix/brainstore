import { AlertTriangle } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export default function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-4 border-black rounded-none bg-white p-6 max-w-md shadow-[10px_10px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex items-start gap-3">
          <span className="bg-red-400 border-[3px] border-black p-2 flex-shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </span>
          <div className="space-y-1">
            <DialogTitle className="text-xl font-black uppercase leading-tight">
              {title}
            </DialogTitle>
            {description && (
              <DialogDescription className="font-bold text-sm text-black/60">
                {description}
              </DialogDescription>
            )}
          </div>
        </div>

        <div className="flex gap-3 flex-wrap pt-1">
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onOpenChange(false);
            }}
            className="bg-red-400 border-4 border-black font-black uppercase px-5 py-2.5 text-sm transition-transform hover:translate-x-[2px] hover:translate-y-[2px] active:translate-x-[4px] active:translate-y-[4px]"
            style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
          >
            {confirmLabel}
          </button>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="bg-white border-4 border-black font-black uppercase px-5 py-2.5 text-sm transition-transform hover:translate-x-[2px] hover:translate-y-[2px] active:translate-x-[4px] active:translate-y-[4px]"
            style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
          >
            {cancelLabel}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}