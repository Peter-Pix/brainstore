import { Loader2, Sparkles } from "lucide-react";

function RefineButton({ t, field, label, onRefine, refining }) {
  const busy = !!refining[field];
  return (
    <button
      type="button"
      onClick={() => onRefine(field)}
      disabled={busy || !!refining.all}
      aria-label={`${t("sales_refine")}: ${label}`}
      title={t("sales_refine")}
      className="border-[3px] border-black bg-white px-2 py-1 flex items-center gap-1 hover:bg-yellow-400 disabled:opacity-40 flex-shrink-0"
    >
      {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
      <span className="font-black text-[10px] uppercase">{busy ? t("sales_refining") : t("sales_refine")}</span>
    </button>
  );
}

export default function SalesCopyEditor({ t, copy, onFieldChange, onCtaChange, onSave, onSaveAsNew, saving, onRefine, refining, updateMode }) {
  const ctaCount = copy.ctas?.length || 0;

  return (
    <div
      className="border-[3px] sm:border-4 border-black bg-white p-4 sm:p-6 space-y-4 sm:space-y-5"
      style={{ boxShadow: "5px 5px 0px 0px rgba(0,0,0,1)" }}
    >
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-2xl font-black uppercase">{t("sales_title")}</h2>
          <p className="font-bold text-xs text-black/50 mt-1">{t("sales_refine_hint")}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => onRefine("all")}
            disabled={!!refining.all}
            className="bg-yellow-400 border-4 border-black font-black uppercase text-sm px-3 py-2 flex items-center gap-2 disabled:opacity-50"
            style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
          >
            {refining.all ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {refining.all ? t("sales_refining") : t("sales_refine_all")}
          </button>
          {updateMode && (
            <button
              type="button"
              onClick={onSaveAsNew}
              disabled={saving}
              className="bg-white border-4 border-black font-black uppercase text-sm px-3 py-2 disabled:opacity-50"
              style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
            >
              {t("sales_save_as_new")}
            </button>
          )}
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="bg-green-400 border-4 border-black font-black uppercase text-sm px-3 py-2 disabled:opacity-50"
            style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
          >
            {saving ? t("generating") : updateMode ? t("sales_update_variant") : t("sales_save_variant")}
          </button>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2 mb-1">
          <label className="font-black text-xs uppercase">{t("sales_headline")}</label>
          <RefineButton t={t} field="headline" label={t("sales_headline")} onRefine={onRefine} refining={refining} />
        </div>
        <input
          type="text"
          value={copy.headline || ""}
          onChange={(e) => onFieldChange("headline", e.target.value)}
          className="w-full border-[3px] border-black p-3 font-black text-base sm:text-lg focus:outline-none focus:shadow-[4px_4px_0px_0px_#facc15]"
        />
      </div>

      <div>
        <div className="flex items-center justify-between gap-2 mb-1">
          <label className="font-black text-xs uppercase">{t("sales_subheadline")}</label>
          <RefineButton t={t} field="subheadline" label={t("sales_subheadline")} onRefine={onRefine} refining={refining} />
        </div>
        <input
          type="text"
          value={copy.subheadline || ""}
          onChange={(e) => onFieldChange("subheadline", e.target.value)}
          className="w-full border-[3px] border-black p-3 font-bold focus:outline-none focus:shadow-[4px_4px_0px_0px_#facc15]"
        />
      </div>

      <div>
        <div className="flex items-center justify-between gap-2 mb-1">
          <label className="font-black text-xs uppercase">{t("sales_body")}</label>
          <RefineButton t={t} field="body" label={t("sales_body")} onRefine={onRefine} refining={refining} />
        </div>
        <textarea
          value={copy.body || ""}
          onChange={(e) => onFieldChange("body", e.target.value)}
          className="w-full border-[3px] border-black p-3 font-bold text-sm leading-relaxed min-h-[180px] sm:min-h-[260px] resize-y focus:outline-none focus:shadow-[4px_4px_0px_0px_#facc15]"
        />
      </div>

      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <label className="font-black text-xs uppercase">{t("sales_ctas")}</label>
            <span
              className={`${ctaCount >= 4 ? "bg-green-400" : "bg-red-400"} border-[3px] border-black font-black text-[10px] px-2 py-0.5 uppercase`}
            >
              {ctaCount}× CTA
            </span>
          </div>
          <RefineButton t={t} field="ctas" label={t("sales_ctas")} onRefine={onRefine} refining={refining} />
        </div>
        <div className="space-y-2">
          {(copy.ctas || []).map((cta, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="bg-black text-white font-black text-xs w-6 h-6 flex items-center justify-center flex-shrink-0">
                {i + 1}
              </span>
              <input
                type="text"
                value={cta}
                onChange={(e) => onCtaChange(i, e.target.value)}
                className="flex-1 border-[3px] border-black p-2 font-bold text-sm focus:outline-none focus:shadow-[4px_4px_0px_0px_#facc15]"
              />
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2 mb-1">
          <label className="font-black text-xs uppercase">{t("sales_offer")}</label>
          <RefineButton t={t} field="offer" label={t("sales_offer")} onRefine={onRefine} refining={refining} />
        </div>
        <textarea
          value={copy.offer || ""}
          onChange={(e) => onFieldChange("offer", e.target.value)}
          className="w-full border-[3px] border-black p-3 font-bold text-sm leading-relaxed min-h-[90px] resize-y focus:outline-none focus:shadow-[4px_4px_0px_0px_#facc15]"
        />
      </div>

      {copy.psychology?.length > 0 && (
        <div>
          <p className="font-black text-xs uppercase mb-2">{t("sales_psychology")}</p>
          <div className="space-y-2">
            {copy.psychology.map((item, i) => (
              <div key={i} className="bg-yellow-400 border-[3px] border-black p-3 font-bold text-sm">
                {item}
              </div>
            ))}
          </div>
        </div>
      )}

      {copy.us_market && (
        <div className="bg-blue-400 border-[3px] border-black p-4">
          <p className="font-black text-xs uppercase mb-1">{t("sales_us_market")}</p>
          <p className="font-bold text-sm leading-snug">{copy.us_market}</p>
        </div>
      )}
    </div>
  );
}