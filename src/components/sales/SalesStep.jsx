import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, ArrowRight, ArrowLeft, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import SalesCopyEditor from "@/components/sales/SalesCopyEditor";
import VariantManager from "@/components/sales/VariantManager";
import VariantCompare from "@/components/sales/VariantCompare";
import { constitutionBlock, languageName } from "@/lib/ai";

export default function SalesStep({
  t,
  language,
  idea,
  marketing,
  sessionId,
  initialAbPlan,
  initialChosenId,
  constitution,
  onUpdate,
  onBack,
  onNext,
}) {
  const [copy, setCopy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [variants, setVariants] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [selected, setSelected] = useState([]);
  const [abPlan, setAbPlan] = useState(initialAbPlan || "");
  const [abLoading, setAbLoading] = useState(false);
  const [refining, setRefining] = useState({});
  const [chosenId, setChosenId] = useState(initialChosenId || null);
  const [view, setView] = useState("editor");

  useEffect(() => {
    loadVariants().then((items) => {
      if (items.length > 0) {
        loadVariant(items[0]);
        setLoading(false);
      } else {
        generateCopy();
      }
    });
  }, []);

  const toPayload = (data) => ({
    session_id: sessionId,
    headline: data.headline || "",
    subheadline: data.subheadline || "",
    body: data.body || "",
    ctas: data.ctas || [],
    offer: data.offer || "",
    psychology: data.psychology || [],
    us_market: data.us_market || "",
  });

  const loadVariants = async () => {
    const page = await base44.entities.SalesVariant.filter(
      { session_id: sessionId },
      { sort: "-created_date", limit: 50 }
    );
    const items = page.items || [];
    setVariants(items);
    return items;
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
${constitutionBlock(constitution)}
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
      const nextCopy = {
        headline: result.headline || "",
        subheadline: result.subheadline || "",
        body: result.body || "",
        ctas: result.ctas || [],
        offer: result.offer || "",
        psychology: result.psychology || [],
        us_market: result.us_market || "",
      };
      setCopy(nextCopy);

      // Store the generated copy right away: it survives a tab switch and is never paid for twice.
      const created = await base44.entities.SalesVariant.create({
        ...toPayload(nextCopy),
        label: `Varianta ${String.fromCharCode(65 + variants.length)}`,
      });
      setVariants((prev) => [created, ...prev]);
      setActiveId(created.id);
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
    const payload = toPayload(copy);

    if (activeId) {
      const updated = await base44.entities.SalesVariant.update(activeId, payload);
      setVariants((prev) => prev.map((variant) => (variant.id === activeId ? updated : variant)));
    } else {
      const created = await base44.entities.SalesVariant.create({
        ...payload,
        label: `Varianta ${String.fromCharCode(65 + variants.length)}`,
      });
      setVariants((prev) => [created, ...prev]);
      setActiveId(created.id);
    }
    setSaving(false);
    toast.success(t("sales_saved"));
  };

  const saveAsNewVariant = async () => {
    if (!copy) return;
    setSaving(true);
    const created = await base44.entities.SalesVariant.create({
      ...toPayload(copy),
      label: `Varianta ${String.fromCharCode(65 + variants.length)}`,
    });
    setVariants((prev) => [created, ...prev]);
    setActiveId(created.id);
    setSaving(false);
    toast.success(t("sales_saved"));
  };

  const loadVariant = (variant) => {
    setActiveId(variant.id);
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
    if (activeId === variant.id) setActiveId(null);
    if (chosenId === variant.id) {
      setChosenId(null);
      if (onUpdate) await onUpdate({ chosen_variant_id: "" });
    }
    toast.success(t("delete_success"));
  };

  const toggleSelect = (variant) => {
    setSelected((prev) => {
      if (prev.includes(variant.id)) return prev.filter((id) => id !== variant.id);
      if (prev.length < 2) return [...prev, variant.id];
      return [prev[1], variant.id];
    });
  };

  const chooseVariant = async (variant) => {
    const next = chosenId === variant.id ? "" : variant.id;
    setChosenId(next || null);
    if (onUpdate) await onUpdate({ chosen_variant_id: next });
    else await base44.entities.IdeaSession.update(sessionId, { chosen_variant_id: next });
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
    if (onUpdate) await onUpdate({ ab_test_plan: result.plan });
    else await base44.entities.IdeaSession.update(sessionId, { ab_test_plan: result.plan });
    setAbLoading(false);
    toast.success(t("sales_ab_saved"));
  };

  const refine = async (field) => {
    if (!copy) return;
    setRefining((prev) => ({ ...prev, [field]: true }));

    const context = `Headline: ${copy.headline || ""}
Subheadline: ${copy.subheadline || ""}
Body: ${copy.body || ""}
CTAs: ${(copy.ctas || []).map((cta, i) => `${i + 1}. ${cta}`).join(" ")}
Offer: ${copy.offer || ""}`;

    const base = `You are an elite direct-response salesperson refining your own sales page. You are NOT writing a new page: the product, the promise, the offer and the structure stay exactly the same. You only make the existing copy better. Language: ${languageName(language)}. Product: ${idea.title}.
${constitutionBlock(constitution)}
CURRENT COPY:
${context}
`;

    const instructions = {
      all: `Rewrite every part, keeping the meaning, the claims and the offer identical. Sharper wording, more specificity and proof, stronger transitions, no clichés, tighter sentences. Keep the body roughly the same length and keep at least 4 CTAs in the same order.`,
      headline: `Rewrite ONLY the headline. Same promise, sharper and more specific, 6-12 words, no clickbait, no emoji.`,
      subheadline: `Rewrite ONLY the subheadline. It supports the headline and promises one concrete outcome. One sentence.`,
      body: `Rewrite ONLY the body copy. Same structure, same claims, same offer. Improve flow, specificity and persuasion, cut clichés. Keep a similar length.`,
      ctas: `Rewrite ONLY the calls to action. Keep exactly ${(copy.ctas || []).length} of them, in the same order and tied to the same moments of the page. Each short, imperative, with a reason to act now.`,
      offer: `Rewrite ONLY the offer section. Same components, same price, same guarantee, but clearer, more concrete and more valuable sounding.`,
    };

    try {
      if (field === "all") {
        const result = await base44.integrations.Core.InvokeLLM({
          prompt: `${base}
${instructions.all}

Return JSON with: headline, subheadline, body, ctas (array of at least 4), offer.`,
          response_json_schema: {
            type: "object",
            properties: {
              headline: { type: "string" },
              subheadline: { type: "string" },
              body: { type: "string" },
              ctas: { type: "array", items: { type: "string" } },
              offer: { type: "string" }
            }
          }
        });
        setCopy((prev) => ({
          ...prev,
          headline: result.headline || prev.headline,
          subheadline: result.subheadline || prev.subheadline,
          body: result.body || prev.body,
          ctas: result.ctas?.length ? result.ctas : prev.ctas,
          offer: result.offer || prev.offer,
        }));
      } else if (field === "ctas") {
        const result = await base44.integrations.Core.InvokeLLM({
          prompt: `${base}
${instructions.ctas}

Return JSON { values } with exactly ${(copy.ctas || []).length} strings.`,
          response_json_schema: {
            type: "object",
            properties: { values: { type: "array", items: { type: "string" } } }
          }
        });
        setCopy((prev) => ({ ...prev, ctas: result.values?.length ? result.values : prev.ctas }));
      } else {
        const result = await base44.integrations.Core.InvokeLLM({
          prompt: `${base}
${instructions[field]}

Return JSON { value } with the new text only.`,
          response_json_schema: {
            type: "object",
            properties: { value: { type: "string" } }
          }
        });
        setCopy((prev) => ({ ...prev, [field]: result.value || prev[field] }));
      }
      toast.success(t("sales_refined"));
    } catch (error) {
      toast.error(t("error_generic"));
    }
    setRefining((prev) => ({ ...prev, [field]: false }));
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
      <div className="flex gap-2 flex-wrap">
        {[
          { value: "editor", label: t("sales_view_editor") },
          { value: "compare", label: t("sales_view_compare") },
        ].map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setView(item.value)}
            aria-pressed={view === item.value}
            className={`border-4 border-black font-black uppercase text-xs px-4 py-2 ${
              view === item.value ? "bg-black text-white" : "bg-white hover:bg-yellow-400"
            }`}
            style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
          >
            {item.label}
          </button>
        ))}
      </div>

      {view === "compare" ? (
        <VariantCompare
          t={t}
          variants={variants}
          chosenId={chosenId}
          onChoose={chooseVariant}
          onLoad={(variant) => {
            loadVariant(variant);
            setView("editor");
          }}
          onDelete={deleteVariant}
        />
      ) : (
      <div className="grid lg:grid-cols-2 gap-4 sm:gap-6 items-start">
        <SalesCopyEditor
          t={t}
          copy={copy}
          onFieldChange={onFieldChange}
          onCtaChange={onCtaChange}
          onSave={saveVariant}
          onSaveAsNew={saveAsNewVariant}
          saving={saving}
          onRefine={refine}
          refining={refining}
          updateMode={Boolean(activeId)}
        />
        <VariantManager
          t={t}
          variants={variants}
          activeId={activeId}
          selected={selected}
          onToggleSelect={toggleSelect}
          onLoad={loadVariant}
          onDelete={deleteVariant}
          onPrepareAb={prepareAb}
          abPlan={abPlan}
          abLoading={abLoading}
        />
      </div>
      )}

      {(onBack || onNext) && (
        <div className="flex gap-4 flex-wrap">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="bg-white border-[3px] sm:border-4 border-black font-black uppercase text-sm px-4 py-3 sm:px-5 sm:py-4 flex items-center gap-2"
              style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
            >
              <ArrowLeft className="w-5 h-5" /> {t("back")}
            </button>
          )}
          {onNext && (
            <button
              type="button"
              onClick={onNext}
              className="flex-1 bg-black text-white border-[3px] sm:border-4 border-black font-black text-base sm:text-xl py-3 sm:py-4 uppercase flex items-center justify-center gap-2 sm:gap-3 min-w-[180px] sm:min-w-[240px]"
              style={{ boxShadow: "6px 6px 0px 0px rgba(0,0,0,1)" }}
            >
              {t("sales_next")} <ArrowRight className="w-6 h-6" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}