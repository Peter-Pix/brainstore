import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, Loader2 } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { getT } from "@/lib/translations";
import { loadSettings } from "@/lib/SettingsContext";
import ProjectHeader from "@/components/project/ProjectHeader";
import ProjectOverview from "@/components/project/ProjectOverview";
import ProjectMarketing from "@/components/project/ProjectMarketing";
import SalesStep from "@/components/sales/SalesStep";
import RoadmapStep from "@/components/roadmap/RoadmapStep";
import BoardPanel from "@/components/board/BoardPanel";
import ExportPdfButton from "@/components/project/ExportPdfButton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ProjectDetail() {
  const { id } = useParams();
  const language = loadSettings().language;
  const t = getT(language);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.IdeaSession.get(id)
      .then(setSession)
      .catch(() => setSession(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (loading || session) return;
    const meta = document.createElement("meta");
    meta.name = "prerender-status-code";
    meta.content = "404";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [loading, session]);

  const updateSession = async (patch) => {
    setSession((prev) => ({ ...prev, ...patch }));
    await base44.entities.IdeaSession.update(id, patch);
  };

  if (loading) {
    return (
      <PageShell maxWidth="max-w-5xl">
        <div className="flex justify-center py-24">
          <Loader2 className="w-10 h-10 animate-spin" />
        </div>
      </PageShell>
    );
  }

  if (!session) {
    return (
      <PageShell maxWidth="max-w-3xl">
        <div
          className="border-4 border-black bg-white p-12 text-center"
          style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
        >
          <h1 className="text-2xl font-black uppercase mb-2">{t("project_not_found")}</h1>
          <p className="font-bold text-black/60 mb-6">{t("project_not_found_sub")}</p>
          <Link
            to="/archiv"
            className="inline-block bg-yellow-400 border-4 border-black font-black uppercase px-6 py-3"
            style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
          >
            {t("project_back")}
          </Link>
        </div>
      </PageShell>
    );
  }

  const idea = {
    title: session.idea_title,
    description: session.idea_description,
    target_audience: session.target_audience,
    ideal_buyer: session.ideal_buyer,
    price_level: session.price_level,
    market_gap: session.market_gap,
    competition: session.competition,
    best_sales_channel: session.best_sales_channel,
    monetization: session.monetization,
    cost_estimate: session.cost_estimate,
    time_to_first_sale: session.time_to_first_sale,
  };

  return (
    <PageShell maxWidth="max-w-5xl">
      <div className="space-y-4 sm:space-y-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <Link
            to="/archiv"
            className="inline-flex items-center gap-2 border-4 border-black bg-white font-black uppercase text-xs px-4 py-2 hover:bg-yellow-400"
            style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
          >
            <ArrowLeft className="w-4 h-4" /> {t("project_back")}
          </Link>
          <ExportPdfButton session={session} t={t} language={language} />
        </div>

        <ProjectHeader session={session} t={t} language={language} />

        <Tabs defaultValue="roadmap">
          <TabsList className="w-full h-auto grid grid-cols-2 sm:grid-cols-5 gap-2 bg-transparent p-0">
            {[
              { value: "roadmap", label: t("project_tab_roadmap") },
              { value: "sales", label: t("project_tab_sales") },
              { value: "board", label: t("board_tab") },
              { value: "marketing", label: t("project_tab_marketing") },
              { value: "overview", label: t("project_tab_overview") },
            ].map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="border-[3px] sm:border-4 border-black bg-white font-black uppercase text-[10px] sm:text-xs px-2 py-2.5 sm:px-3 sm:py-3 rounded-none shadow-none data-[state=active]:bg-yellow-400 data-[state=active]:text-black data-[state=active]:shadow-none"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="roadmap" className="mt-4 sm:mt-6">
            <RoadmapStep
              t={t}
              language={language}
              idea={idea}
              sessionId={session.id}
              initialSteps={session.roadmap || []}
              initialPrompt={session.final_prompt || ""}
              constitution={session.board_master || ""}
              onUpdate={updateSession}
            />
          </TabsContent>

          <TabsContent value="sales" className="mt-4 sm:mt-6">
            <SalesStep
              t={t}
              language={language}
              idea={idea}
              marketing={session.marketing_data}
              sessionId={session.id}
              initialAbPlan={session.ab_test_plan || ""}
              initialChosenId={session.chosen_variant_id || null}
              constitution={session.board_master || ""}
              onUpdate={updateSession}
            />
          </TabsContent>

          <TabsContent value="board" className="mt-4 sm:mt-6">
            <BoardPanel session={session} t={t} language={language} onUpdate={updateSession} />
          </TabsContent>

          <TabsContent value="marketing" className="mt-4 sm:mt-6">
            <ProjectMarketing
              session={session}
              t={t}
              language={language}
              onUpdate={updateSession}
              constitution={session.board_master || ""}
            />
          </TabsContent>

          <TabsContent value="overview" className="mt-4 sm:mt-6">
            <ProjectOverview session={session} t={t} language={language} onUpdate={updateSession} />
          </TabsContent>
        </Tabs>
      </div>
    </PageShell>
  );
}