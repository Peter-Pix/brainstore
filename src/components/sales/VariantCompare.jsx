import { Check, FileDown, PenLine, Trash2 } from "lucide-react";

const words = (text) => String(text || "").trim().split(/\s+/).filter(Boolean).length;

const clamp = (lines) => ({
  display: "-webkit-box",
  WebkitLineClamp: lines,
  WebkitBoxOrient: "vertical",
  overflow: "hidden",
});

function Metric({ label, value }) {
  return (
    <div className="flex-1 border-r-[3px] border-black last:border-r-0 px-2 py-2 text-center">
      <p className="font-black text-lg leading-none">{value}</p>
      <p className="font-black text-[9px] uppercase text-black/50 mt-1">{label}</p>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="border-t-[3px] border-black px-3 py-2.5">
      <p className="font-black text-[10px] uppercase text-black/50 mb-1">{label}</p>
      <div className="font-bold text-sm leading-snug">{children}</div>
    </div>
  );
}

function Column({ t, variant, chosen, onChoose, onLoad, onDelete }) {
  const ctas = variant.ctas || [];

  return (
    <div
      className={`flex-1 min-w-[270px] flex flex-col border-4 border-black ${chosen ? "bg-yellow-100" : "bg-white"}`}
      style={{ boxShadow: chosen ? "8px 8px 0px 0px rgba(0,0,0,1)" : "4px 4px 0px 0px rgba(0,0,0,1)" }}
    >
      <div
        className={`flex items-center justify-between gap-2 px-3 py-2 border-b-4 border-black ${
          chosen ? "bg-black text-white" : "bg-white"
        }`}
      >
        <span className="font-black uppercase text-sm truncate">{variant.label}</span>
        {chosen && (
          <span className="bg-yellow-400 text-black border-[3px] border-black font-black text-[9px] uppercase px-1.5 py-0.5 flex items-center gap-1 flex-shrink-0">
            <Check className="w-3 h-3" /> {t("sales_chosen")}
          </span>
        )}
      </div>

      <div className="flex border-b-[3px] border-black">
        <Metric label="CTA" value={ctas.length} />
        <Metric label={t("sales_words")} value={words(variant.body)} />
        <Metric label={t("sales_psych_count")} value={(variant.psychology || []).length} />
      </div>

      <Field label={t("sales_headline")}>
        <p className="font-black text-base leading-tight" style={clamp(4)}>
          {variant.headline || "—"}
        </p>
      </Field>

      <Field label={t("sales_subheadline")}>
        <p className="text-black/70" style={clamp(3)}>
          {variant.subheadline || "—"}
        </p>
      </Field>

      <Field label={t("sales_ctas")}>
        {ctas.length === 0 ? (
          <p className="text-black/40">—</p>
        ) : (
          <ol className="space-y-1">
            {ctas.map((cta, index) => (
              <li key={index} className="flex gap-1.5 text-xs">
                <span className="font-black text-black/40 flex-shrink-0">{index + 1}.</span>
                <span className="leading-snug">{cta}</span>
              </li>
            ))}
          </ol>
        )}
      </Field>

      <Field label={t("sales_offer")}>
        <p className="text-black/70" style={clamp(4)}>
          {variant.offer || "—"}
        </p>
      </Field>

      <Field label={t("sales_body")}>
        <p className="text-black/70 text-xs" style={clamp(10)}>
          {variant.body || "—"}
        </p>
      </Field>

      <div className="mt-auto border-t-[3px] border-black p-3 space-y-2">
        <button
          type="button"
          onClick={() => onChoose(variant)}
          aria-pressed={chosen}
          className={`w-full border-[3px] border-black font-black uppercase text-xs px-3 py-2 flex items-center justify-center gap-1.5 ${
            chosen ? "bg-black text-white" : "bg-yellow-400 hover:bg-yellow-300"
          }`}
          style={{ boxShadow: "3px 3px 0px 0px rgba(0,0,0,1)" }}
        >
          <FileDown className="w-3.5 h-3.5" />
          {chosen ? t("sales_chosen") : t("sales_choose_export")}
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onLoad(variant)}
            className="flex-1 border-[3px] border-black bg-white font-black uppercase text-[10px] px-2 py-1.5 flex items-center justify-center gap-1 hover:bg-yellow-400"
          >
            <PenLine className="w-3 h-3" /> {t("sales_open_editor")}
          </button>
          <button
            type="button"
            onClick={() => onDelete(variant)}
            aria-label={t("delete")}
            className="border-[3px] border-black bg-white p-1.5 hover:bg-red-400 flex-shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function VariantCompare({ t, variants, chosenId, onChoose, onLoad, onDelete }) {
  return (
    <div className="border-[3px] sm:border-4 border-black bg-white p-4 sm:p-5 space-y-4" style={{ boxShadow: "5px 5px 0px 0px rgba(0,0,0,1)" }}>
      <div>
        <h2 className="text-2xl font-black uppercase">{t("sales_compare_title")}</h2>
        <p className="font-bold text-xs text-black/50 mt-1">{t("sales_compare_sub")}</p>
        <p className="font-bold text-xs text-black/50 mt-1">{t("sales_compare_hint")}</p>
      </div>

      {variants.length === 0 ? (
        <p className="font-bold text-sm text-black/40">{t("sales_compare_empty")}</p>
      ) : (
        <div className="overflow-x-auto pb-3">
          <div className="flex gap-4 items-stretch min-w-full">
            {variants.map((variant) => (
              <Column
                key={variant.id}
                t={t}
                variant={variant}
                chosen={chosenId === variant.id}
                onChoose={onChoose}
                onLoad={onLoad}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}