import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { LayoutDashboard, Lightbulb, Gauge, Target } from "lucide-react";

const SCORES = { low: 1, medium: 2, high: 3 };

const LEVEL_STYLES = {
  low: "bg-green-400",
  medium: "bg-yellow-400",
  high: "bg-red-400",
};

const AUDIENCE_MAX_LENGTH = 46;

const firstAudience = (value) =>
  (value || "").split(/[;,]/)[0].replace(/\s+/g, " ").trim();

function topAudiences(sessions, limit = 3) {
  const map = new Map();
  sessions.forEach((session) => {
    const full = firstAudience(session.target_audience);
    if (!full) return;
    const label =
      full.length > AUDIENCE_MAX_LENGTH
        ? `${full.slice(0, AUDIENCE_MAX_LENGTH - 1).trimEnd()}…`
        : full;
    const key = full.toLowerCase();
    const current = map.get(key);
    map.set(key, { label: current?.label || label, full, count: (current?.count || 0) + 1 });
  });
  return [...map.values()].sort((a, b) => b.count - a.count).slice(0, limit);
}

export default function StatsOverview({ t }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const [total, sessions] = await Promise.all([
        base44.entities.IdeaSession.count({}),
        base44.entities.IdeaSession.list("-created_date", 200),
      ]);
      if (!active) return;

      const scored = sessions.filter((session) => SCORES[session.difficulty]);
      const average = scored.length
        ? scored.reduce((sum, session) => sum + SCORES[session.difficulty], 0) / scored.length
        : null;
      const level = average === null ? null : average < 1.67 ? "low" : average < 2.34 ? "medium" : "high";

      setData({ total, average, level, audiences: topAudiences(sessions) });
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const maxCount = data?.audiences?.[0]?.count || 1;

  return (
    <div
      className="border-4 border-black bg-white"
      style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
    >
      <div className="bg-black text-white px-4 py-2 flex items-center gap-2">
        <LayoutDashboard className="w-4 h-4" />
        <p className="font-black uppercase text-xs tracking-wider">{t("dash_title")}</p>
      </div>

      <div className="grid md:grid-cols-3 divide-y-4 md:divide-y-0 md:divide-x-4 divide-black">
        <section className="p-4 sm:p-5">
          <div className="flex items-center gap-2 mb-2">
            <Lightbulb className="w-4 h-4" />
            <p className="font-black text-[11px] uppercase tracking-wide">{t("dash_saved_ideas")}</p>
          </div>
          <p className="text-4xl font-black leading-none">{data ? data.total : "…"}</p>
        </section>

        <section className="p-4 sm:p-5">
          <div className="flex items-center gap-2 mb-2">
            <Gauge className="w-4 h-4" />
            <p className="font-black text-[11px] uppercase tracking-wide">{t("dash_difficulty")}</p>
          </div>
          {data?.level ? (
            <>
              <div className="flex items-baseline gap-2">
                <span
                  className={`${LEVEL_STYLES[data.level]} border-[3px] border-black font-black uppercase text-sm px-2 py-0.5`}
                >
                  {t(`dash_difficulty_${data.level}`)}
                </span>
                <span className="font-black text-xs text-black/40">
                  {data.average.toFixed(1)} / 3
                </span>
              </div>
              <div className="flex gap-1 mt-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className={`h-3 flex-1 border-[3px] border-black ${
                      n <= Math.round(data.average) ? LEVEL_STYLES[data.level] : "bg-white"
                    }`}
                  />
                ))}
              </div>
            </>
          ) : (
            <p className="font-bold text-sm text-black/40">
              {data ? t("dash_no_data") : "…"}
            </p>
          )}
        </section>

        <section className="p-4 sm:p-5">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4" />
            <p className="font-black text-[11px] uppercase tracking-wide">{t("dash_audiences")}</p>
          </div>
          {!data ? (
            <p className="font-bold text-sm text-black/40">…</p>
          ) : data.audiences.length === 0 ? (
            <p className="font-bold text-sm text-black/40">{t("dash_no_data")}</p>
          ) : (
            <div className="space-y-2">
              {data.audiences.map((audience) => (
                <div key={audience.label}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-xs leading-tight line-clamp-1" title={audience.full}>
                      {audience.label}
                    </p>
                    <span className="font-black text-[10px] bg-black text-white px-1.5 flex-shrink-0">
                      {audience.count}
                    </span>
                  </div>
                  <div className="h-2.5 border-2 border-black bg-white mt-1">
                    <div
                      className="h-full bg-blue-400"
                      style={{ width: `${(audience.count / maxCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}