export default function SalesCopyEditor({ t, copy, onFieldChange, onCtaChange, onSave, saving }) {
  const ctaCount = copy.ctas?.length || 0;

  return (
    <div
      className="border-4 border-black bg-white p-6 space-y-5"
      style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
    >
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h2 className="text-2xl font-black uppercase">{t("sales_title")}</h2>
        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="bg-green-400 border-4 border-black font-black uppercase text-sm px-4 py-2 disabled:opacity-50"
          style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
        >
          {saving ? t("generating") : t("sales_save_variant")}
        </button>
      </div>

      <div>
        <label className="font-black text-xs uppercase block mb-1">{t("sales_headline")}</label>
        <input
          type="text"
          value={copy.headline || ""}
          onChange={(e) => onFieldChange("headline", e.target.value)}
          className="w-full border-[3px] border-black p-3 font-black text-lg focus:outline-none focus:shadow-[4px_4px_0px_0px_#facc15]"
        />
      </div>

      <div>
        <label className="font-black text-xs uppercase block mb-1">{t("sales_subheadline")}</label>
        <input
          type="text"
          value={copy.subheadline || ""}
          onChange={(e) => onFieldChange("subheadline", e.target.value)}
          className="w-full border-[3px] border-black p-3 font-bold focus:outline-none focus:shadow-[4px_4px_0px_0px_#facc15]"
        />
      </div>

      <div>
        <label className="font-black text-xs uppercase block mb-1">{t("sales_body")}</label>
        <textarea
          value={copy.body || ""}
          onChange={(e) => onFieldChange("body", e.target.value)}
          className="w-full border-[3px] border-black p-3 font-bold text-sm leading-relaxed min-h-[260px] resize-y focus:outline-none focus:shadow-[4px_4px_0px_0px_#facc15]"
        />
      </div>

      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <label className="font-black text-xs uppercase">{t("sales_ctas")}</label>
          <span
            className={`${ctaCount >= 4 ? "bg-green-400" : "bg-red-400"} border-[3px] border-black font-black text-[10px] px-2 py-0.5 uppercase`}
          >
            {ctaCount}× CTA
          </span>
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
        <label className="font-black text-xs uppercase block mb-1">{t("sales_offer")}</label>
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