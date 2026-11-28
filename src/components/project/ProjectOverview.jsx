import { useState } from "react";
import { Check, Edit3, X } from "lucide-react";
import ResearchPanel from "@/components/ideas/ResearchPanel";
import ProjectScore from "@/components/project/ProjectScore";
import { hasResearch } from "@/lib/research";

export default function ProjectOverview({ session, t, language, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({});

  const fields = [
    { key: "idea_title", label: t("field_title") },
    { key: "idea_description", label: t("field_desc") },
    { key: "target_audience", label: t("field_audience") },
    { key: "monetization", label: t("field_monetization") },
  ];

  const startEdit = () => {
    setDraft({
      idea_title: session.idea_title || "",
      idea_description: session.idea_description || "",
      target_audience: session.target_audience || "",
      monetization: session.monetization || "",
    });
    setEditing(true);
  };

  const save = async () => {
    await onUpdate(draft);
    setEditing(false);
  };

  if (editing) {
    return (
      <div
        className="border-4 border-black bg-white p-6 space-y-4"
        style={{ boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)" }}
      >
        {fields.map(({ key, label }) => (
          <div key={key}>
            <label className="font-black text-xs uppercase block mb-1">{label}</label>
            <textarea
              value={draft[key]}
              onChange={(e) => setDraft((prev) => ({ ...prev, [key]: e.target.value }))}
              className="w-full border-[3px] border-black p-3 font-bold text-sm min-h-[60px] resize-y focus:outline-none focus:shadow-[4px_4px_0px_0px_#facc15]"
            />
          </div>
        ))}
        <div className="flex gap-3 flex-wrap">
          <button
            type="button"
            onClick={save}
            className="bg-green-400 border-4 border-black font-black uppercase px-5 py-2.5 flex items-center gap-2"
            style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
          >
            <Check className="w-4 h-4" /> {t("save")}
          </button>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="bg-white border-4 border-black font-black uppercase px-5 py-2.5 flex items-center gap-2"
            style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
          >
            <X className="w-4 h-4" /> {t("cancel")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 gap-4">
        {[
          { key: "idea_description", label: t("field_desc"), color: "bg-yellow-400" },
          { key: "target_audience", label: t("field_audience"), color: "bg-pink-400" },
          { key: "monetization", label: t("field_monetization"), color: "bg-green-400" },
          { key: "best_sales_channel", label: t("res_channel"), color: "bg-blue-400" },
        ].map(({ key, label, color }) => (
          <div key={key} className="border-4 border-black bg-white p-4" style={{ boxShadow: "5px 5px 0px 0px rgba(0,0,0,1)" }}>
            <span className={`${color} border-2 border-black font-black text-[10px] uppercase px-1.5 py-0.5 inline-block mb-2`}>
              {label}
            </span>
            <p className="font-bold text-sm leading-relaxed">{session[key] || "—"}</p>
          </div>
        ))}
      </div>

      <ProjectScore session={session} t={t} language={language} onUpdate={onUpdate} />

      {(hasResearch(session) || session.verdict_reason) && (
        <ResearchPanel research={session} t={t} />
      )}

      <button
        type="button"
        onClick={startEdit}
        className="bg-white border-4 border-black font-black uppercase text-sm px-4 py-2.5 flex items-center gap-2"
        style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
      >
        <Edit3 className="w-4 h-4" /> {t("project_edit")}
      </button>
    </div>
  );
}