import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, ArrowRight, ArrowLeft, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import SalesCopyEditor from "@/components/sales/SalesCopyEditor";
import VariantManager from "@/components/sales/VariantManager";

const languageName = (language) =>
  language === "cs" ? "Czech" : language === "pl" ? "Polish" : "English";

export default function SalesStep({ t, language, idea, marketing, sessionId, onBack, onNext }) {
  const [copy, setCopy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [variants, setVariants] = useState([]);
  const [selected, setSelected] = useState([]);
  const [abPlan, setAbPlan] = useState("");
  const [abLoading, setAbLoading] = useState(false);

  useEffect(() => {
    generateCopy();
    loadVariants();
  }, []);

  const loadVariants = async () => {
    const page = await base44.entities.SalesVariant.filter(
      { session_id: sessionId },
      { sort: "-created_date", limit: 50 }
    );
    setVariants(page.items || []);
  };

  const generateCopy = async () => {
    setLoading(true);
    setFailed(false);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `You are one of the best direct-response copywriters in the world, trained on the US market (Gary Halbert, David Ogilvy, Alex Hormozi). Write complete sales page copy in ${languageName(language)}.

Product: ${idea.title}
What it does: ${idea.description}
Target audience: ${idea.target_audience}
Ideal buyer: ${idea.ideal_buyer || idea.target_audience}
Price level: ${idea.price_level || "not specified"}
Market gap: ${idea.market_gap || "not specified"}
Competition: ${idea.competition || "not specified"}
Best sales channel: ${idea.best_sales_channel || "not specified"}
USPs: ${(marketing?.usps || []).join("; ") || "not specified"}

RULES:
- The copy must be ready to paste into a sales page, in the buyer's own language and words.
- At least 4 calls to action spread through the page: hero, after the benefits, after the proof, at the final offer. Each CTA short, imperative, with a reason to act now.
- Use the conversion psychology the best US sellers use: social proof, scarcity, authority, loss aversion, anchoring, risk reversal, reciprocity. For every tactic say which one it is, where it appears and why it works.
- Concrete numbers, specific claims, no empty hype, no clichés.
- Base the structure on what already sells in this niche on the US market.

Return JSON with: headline, subheadline, body (the whole page copy), ctas (array of at least 4 CTA lines), offer (offer, bonuses, guarantee), psychology (array of "tactic — where it is and why it works"), us_market (what the best US products in this niche do).`,
        response_json_schema: {
          type: "object",
          properties: {
            headline: { type: "string" },
            subheadline: { type: "string" },
            body: { type: "string" },
            ctas: { type: "array", items: { type: "string" } },
            offer: { type: "string" },
            psychology: { type: "array", items: { type: "string" } },
            us_market: { type: "string" }
          }
        }
      });
      setCopy({
        headline: result.headline || "",
        subheadline: result.subheadline || "",
        body: result.body || "",
        ctas: result.ctas || [],
        offer: result.offer || "",
        psychology: result.psychology || [],
        us_market: result.us_market || "",
      });
    } catch (error) {
      setFailed(true);
    }
    setLoading(false);
  };

  const onFieldChange = (field, value) => setCopy((prev) => ({ ...prev, [field]: value }));

  const onCtaChange = (index, value) =>
    setCopy((prev) => ({
      ...prev,
      ctas: (prev.ctas || []).map((cta, i) => (i === index ? value : cta)),
    }));

  const saveVariant = async () => {
    if (!copy) return;
    setSaving(true);
    const created = await base44.entities.SalesVariant.create({
      session_id: sessionId,
      label: `Varianta ${String.fromCharCode(65 + variants.length)}`,
      headline: copy.headline || "",
      subheadline: copy.subheadline || "",
      body: copy.body || "",
      ctas: copy.ctas || [],
      offer: copy.offer || "",
      psychology: copy.psychology || [],
      us_market: copy.us_market || "",
    });
    setVariants((prev) => [created, ...prev]);
    setSaving(false);
    toast.success(t("sales_saved"));
  };

  const loadVariant = (variant) => {
    setCopy({
      headline: variant.headline || "",
      subheadline: variant.subheadline || "",
      body: variant.body || "",
      ctas: variant.ctas || [],
      offer: variant.offer || "",
      psychology: variant.psychology || [],
      us_market: variant.us_market || "",
    });
  };

  const deleteVariant = async (variant) => {
    await base44.entities.SalesVariant.delete(variant.id);
    setVariants((prev) => prev.filter((v) => v.id !== variant.id));
    setSelected((prev) => prev.filter((id) => id !== variant.id));
    toast.success(t("delete_success"));
  };

  const toggleSelect = (variant) => {
    setSelected((prev) => {
      if (prev.includes(variant.id)) return prev.filter((id) => id !== variant.id);
      if (prev.length < 2) return [...prev, variant.id];
      return [prev[1], variant.id];
    });
  };

  const prepareAb = async () => {
    const [a, b] = selected
      .map((id) => variants.find((variant) => variant.id === id))
      .filter(Boolean);
    if (!a || !b) return;

    setAbLoading(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are a conversion optimization expert. Prepare a practical A/B test plan in ${languageName(language)} for two sales page variants of "${idea.title}".

Variant ${a.label}
Headline: ${a.headline}
CTAs: ${(a.ctas || []).join(" | ")}
Offer: ${a.offer}

Variant ${b.label}
Headline: ${b.headline}
CTAs: ${(b.ctas || []).join(" | ")}
Offer: ${b.offer}

Return a short, concrete plan: hypothesis, exactly what is being tested, primary metric, minimum sample size and test duration for a realistic budget, success criteria, and which variant should win and why. Plain text, no markdown headers.`,
      response_json_schema: {
        type: "object",
        properties: { plan: { type: "string" } }
      }
    });
    setAbPlan(result.plan);
    await base44.entities.IdeaSession.update(sessionId, { ab_test_plan: result.plan });
    setAbLoading(false);
    toast.success(t("sales_ab_saved"));
  };

  if (loading || failed || !copy) {
    return (
      <div
        className="border-4 border-black bg-white p-10 flex flex-col items-center gap-5"
        style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
      >
        {failed ? (
          <>
            <h2 className="text-2xl font-black uppercase text-center">{t("sales_generating")}</h2>
            <button
              type="button"
              onClick={generateCopy}
              className="bg-yellow-400 border-4 border-black font-black uppercase px-5 py-2.5 flex items-center gap-2"
              style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
            >
              <RefreshCw className="w-4 h-4" /> {t("sales_generate_btn")}
            </button>
          </>
        ) : (
          <>
            <Loader2 className="w-12 h-12 animate-spin" />
            <h2 className="text-2xl font-black uppercase text-center">{t("sales_generating")}</h2>
            <p className="font-bold text-black/60 text-center max-w-md">{t("sales_generating_sub")}</p>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <SalesCopyEditor
          t={t}
          copy={copy}
          onFieldChange={onFieldChange}
          onCtaChange={onCtaChange}
          onSave={saveVariant}
          saving={saving}
        />
        <VariantManager
          t={t}
          variants={variants}
          selected={selected}
          onToggleSelect={toggleSelect}
          onLoad={loadVariant}
          onDelete={deleteVariant}
          onPrepareAb={prepareAb}
          abPlan={abPlan}
          abLoading={abLoading}
        />
      </div>

      <div className="flex gap-4 flex-wrap">
        <button
          type="button"
          onClick={onBack}
          className="bg-white border-4 border-black font-black uppercase px-5 py-4 flex items-center gap-2"
          style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
        >
          <ArrowLeft className="w-5 h-5" /> {t("back")}
        </button>
        <button
          type="button"
          onClick={onNext}
          className="flex-1 bg-black text-white border-4 border-black font-black text-xl py-4 uppercase flex items-center justify-center gap-3 min-w-[240px]"
          style={{ boxShadow: "6px 6px 0px 0px rgba(0,0,0,1)" }}
        >
          {t("sales_next")} <ArrowRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}