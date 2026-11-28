import { Check, Loader2, Trash2 } from "lucide-react";

export default function VariantManager({
  t,
  variants,
  activeId,
  selected,
  onToggleSelect,
  onLoad,
  onDelete,
  onPrepareAb,
  abPlan,
  abLoading,
}) {
  return (
    <div
      className="border-[3px] sm:border-4 border-black bg-white p-4 sm:p-6 space-y-4"
      style={{ boxShadow: "5px 5px 0px 0px rgba(0,0,0,1)" }}
    >
      <h3 className="text-xl font-black uppercase">{t("sales_variants")}</h3>

      {variants.length === 0 ? (
        <p className="font-bold text-sm text-black/40">{t("sales_no_variants")}</p>
      ) : (
        <div className="space-y-2">
          {variants.map((variant) => {
            const isSelected = selected.includes(variant.id);
            return (
              <div
                key={variant.id}
                className={`flex items-center gap-2 border-[3px] border-black p-2 ${
                  activeId === variant.id ? "bg-yellow-100" : "bg-white"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleSelect(variant)}
                  aria-pressed={isSelected}
                  aria-label={t("sales_ab_title")}
                  className={`w-6 h-6 border-[3px] border-black flex items-center justify-center flex-shrink-0 ${
                    isSelected ? "bg-black text-white" : "bg-white hover:bg-yellow-400"
                  }`}
                >
                  {isSelected && <Check className="w-4 h-4" />}
                </button>
                <button type="button" onClick={() => onLoad(variant)} className="flex-1 text-left min-w-0">
                  <p className="font-black text-sm uppercase">{variant.label}</p>
                  <p className="font-bold text-xs text-black/50 line-clamp-1">{variant.headline}</p>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(variant)}
                  aria-label={t("delete")}
                  className="border-[3px] border-black p-1.5 hover:bg-red-400 flex-shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <div className="border-t-4 border-black pt-4 space-y-2">
        <p className="font-black text-xs uppercase">{t("sales_ab_title")}</p>
        <p className="font-bold text-xs text-black/50">
          {selected.length === 2 ? t("sales_ab_ready") : t("sales_ab_hint")}
        </p>
        <button
          type="button"
          onClick={onPrepareAb}
          disabled={selected.length !== 2 || abLoading}
          className="bg-black text-white border-4 border-black font-black uppercase text-sm px-4 py-2.5 flex items-center gap-2 disabled:opacity-40"
          style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
        >
          {abLoading && <Loader2 className="w-4 h-4 animate-spin" />}
          {abLoading ? t("sales_ab_preparing") : t("sales_ab_prepare")}
        </button>
      </div>

      {abPlan && (
        <div className="bg-yellow-400 border-[3px] border-black p-4">
          <p className="font-black text-xs uppercase mb-1">{t("sales_ab_plan")}</p>
          <p className="font-bold text-sm leading-relaxed whitespace-pre-wrap">{abPlan}</p>
        </div>
      )}
    </div>
  );
}