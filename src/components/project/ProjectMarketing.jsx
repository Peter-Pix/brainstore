import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Plus, RefreshCw, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";

const languageName = (language) =>
  language === "cs" ? "Czech" : language === "pl" ? "Polish" : "English";

const SECTIONS = [
  { key: "tactics", titleKey: "tactics_title", color: "bg-pink-400", count: 6 },
  { key: "usps", titleKey: "usps_title", color: "bg-yellow-400", count: 4 },
  { key: "channels", titleKey: "channels_title", color: "bg-green-400", count: 4 },
  { key: "viral_ideas", titleKey: "viral_title", color: "bg-blue-400", count: 4 },
];

const SECTION_LABELS = {
  tactics: "marketing tactics",
  usps: "selling arguments (USPs)",
  channels: "sales channels",
  viral_ideas: "viral content ideas",
};

const readData = (session) => {
  const data = session.marketing_data || {};
  return {
    tactics: data.tactics?.length ? data.tactics : session.marketing_ideas || [],
    usps: data.usps || [],
    channels: data.channels || [],
    viral_ideas: data.viral_ideas || [],
  };
};

export default function ProjectMarketing({ session, t, language, onUpdate, constitution }) {
  const [draft, setDraft] = useState(readData(session));
  const [busy, setBusy] = useState(null);
  const [saving, setSaving] = useState(null);

  useEffect(() => {
    setDraft(readData(session));
  }, [session.marketing_data, session.marketing_ideas]);

  const updateItem = (key, index, value) => {
    setDraft((prev) => ({
      ...prev,
      [key]: prev[key].map((item, i) => (i === index ? value : item)),
    }));
  };

  const addItem = (key) => {
    setDraft((prev) => ({ ...prev, [key]: [...prev[key], ""] }));
  };

  const removeItem = (key, index) => {
    setDraft((prev) => ({ ...prev, [key]: prev[key].filter((item, i) => i !== index) }));
  };

  const save = async (key) => {
    setSaving(key);
    const cleaned = draft[key].map((item) => item.trim()).filter(Boolean);
    await onUpdate({ marketing_data: { ...draft, [key]: cleaned } });
    setDraft((prev) => ({ ...prev, [key]: cleaned }));
    setSaving(null);
    toast.success(t("marketing_saved"));
  };

  const regenerate = async (key) => {
    const section = SECTIONS.find((item) => item.key === key);
    const count = Math.max(draft[key].filter(Boolean).length, section.count);
    setBusy(key);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `You are the sales and marketing seat of a project board. Rewrite the ${SECTION_LABELS[key]} for this digital product, in ${languageName(language)}.

PROJECT
Name: ${session.idea_title}
What it does: ${session.idea_description || "-"}
Target audience: ${session.target_audience || "-"}
Ideal buyer: ${session.ideal_buyer || "-"}
Price level: ${session.price_level || "-"}
Monetization: ${session.monetization || "-"}
Market gap: ${session.market_gap || "-"}
Competition: ${session.competition || "-"}
Best sales channel: ${session.best_sales_channel || "-"}
${constitution ? `\nPROJECT CONSTITUTION (binding decisions of the board, follow them):\n${constitution}\n` : ""}
CURRENT ${SECTION_LABELS[key].toUpperCase()}:
${draft[key].filter(Boolean).map((item, i) => `${i + 1}. ${item}`).join("\n") || "empty"}

TASK
- Produce ${count} items.
- Keep what already works, replace the weak ones. Every item must be specific to this product and usable tomorrow: no generic advice, no clichés.
- Selling arguments: each is one sharp claim with a concrete outcome for the buyer.
- Plain sentences, no numbering inside the text, no quotes, no markdown.

Return JSON { items }.`,
        response_json_schema: {
          type: "object",
          properties: { items: { type: "array", items: { type: "string" } } }
        }
      });

      const items = (result.items || []).filter(Boolean);
      setDraft((prev) => ({ ...prev, [key]: items }));
      await onUpdate({ marketing_data: { ...draft, [key]: items } });
      toast.success(t("marketing_saved"));
    } catch (error) {
      toast.error(t("marketing_error"));
    }
    setBusy(null);
  };

  return (
    <div className="grid md:grid-cols-2 gap-5">
      {SECTIONS.map((section) => {
        const items = draft[section.key];
        const isBusy = busy === section.key;
        return (
          <div
            key={section.key}
            className={`border-4 border-black ${section.color} p-5`}
            style={{ boxShadow: "6px 6px 0px 0px rgba(0,0,0,1)" }}
          >
            <div className="flex items-start justify-between gap-2 flex-wrap mb-3">
              <h3 className="text-xl font-black uppercase">{t(section.titleKey)}</h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => regenerate(section.key)}
                  disabled={isBusy}
                  aria-label={t("marketing_regenerate")}
                  title={t("marketing_regenerate")}
                  className="border-[3px] border-black bg-white px-2 py-1 flex items-center gap-1 hover:bg-black hover:text-white disabled:opacity-40"
                >
                  {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                  <span className="font-black text-[10px] uppercase">
                    {isBusy ? t("marketing_regenerating") : t("marketing_regenerate")}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => addItem(section.key)}
                  aria-label={t("marketing_add")}
                  title={t("marketing_add")}
                  className="border-[3px] border-black bg-white px-2 py-1 flex items-center gap-1 hover:bg-black hover:text-white"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span className="font-black text-[10px] uppercase">{t("marketing_add")}</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {items.length === 0 && (
                <p className="font-bold text-xs text-black/60 bg-white border-[3px] border-black p-3">
                  {t("marketing_empty")}
                </p>
              )}
              {items.map((item, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="bg-black text-white font-black text-[10px] px-1.5 py-1 flex-shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <textarea
                    value={item}
                    onChange={(e) => updateItem(section.key, i, e.target.value)}
                    placeholder={t("marketing_item_placeholder")}
                    className="flex-1 bg-white border-[3px] border-black p-2 font-bold text-sm min-h-[52px] resize-y focus:outline-none focus:shadow-[4px_4px_0px_0px_#facc15]"
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(section.key, i)}
                    aria-label={t("delete")}
                    className="border-[3px] border-black bg-white p-1.5 hover:bg-red-400 flex-shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => save(section.key)}
              disabled={saving === section.key}
              className="mt-3 bg-black text-white border-[3px] border-black font-black uppercase text-[11px] px-3 py-2 flex items-center gap-1.5 disabled:opacity-50"
            >
              {saving === section.key ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              {t("marketing_save")}
            </button>
          </div>
        );
      })}
    </div>
  );
}