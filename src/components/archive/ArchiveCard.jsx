import { motion, AnimatePresence } from "framer-motion";
import { Check, CheckCircle, ChevronDown, Download, Edit3, Trash2, X } from "lucide-react";
import ResearchPanel from "@/components/ideas/ResearchPanel";
import { VERDICT_STYLES, verdictLabel, hasResearch } from "@/lib/research";

function IconButton({ onClick, label, color, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`${color} w-9 h-9 border-[3px] border-black flex items-center justify-center transition-transform hover:translate-x-[1px] hover:translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px]`}
      style={{ boxShadow: "2px 2px 0px 0px rgba(0,0,0,1)" }}
    >
      {children}
    </button>
  );
}

export default function ArchiveCard({
  session,
  index,
  t,
  selected,
  onToggleSelect,
  isEditing,
  editData,
  setEditData,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onDelete,
  onExport,
  detailOpen,
  onToggleDetail,
}) {
  const verdict = verdictLabel(t, session.verdict);
  const categoryKey = session.status || (session.final_prompt ? "completed" : "idea");
  const category =
    {
      idea: { label: t("cat_idea"), color: "bg-yellow-400" },
      marketing: { label: t("cat_marketing"), color: "bg-pink-400" },
      completed: { label: t("cat_prompt"), color: "bg-blue-400" },
    }[categoryKey] || { label: session.status || "", color: "bg-white" };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ delay: index * 0.05 }}
      className={`flex flex-col border-4 border-black ${selected ? "bg-yellow-50" : "bg-white"} ${isEditing ? "sm:col-span-2" : ""}`}
      style={{ boxShadow: selected ? "8px 8px 0px 0px #facc15" : "8px 8px 0px 0px rgba(0,0,0,1)" }}
    >
      <div className="flex items-start justify-between gap-3 p-5 pb-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onToggleSelect}
            aria-pressed={Boolean(selected)}
            aria-label={t("bulk_select_one")}
            className={`w-6 h-6 border-[3px] border-black flex items-center justify-center flex-shrink-0 ${
              selected ? "bg-black text-white" : "bg-white hover:bg-yellow-400"
            }`}
          >
            {selected && <Check className="w-4 h-4" />}
          </button>
          {category.label && (
            <span
              className={`${category.color} border-[3px] border-black font-black text-[11px] px-2.5 py-1 uppercase tracking-wide`}
            >
              {category.label}
            </span>
          )}
          {verdict && (
            <span
              className={`${VERDICT_STYLES[session.verdict] || "bg-white"} border-[3px] border-black font-black text-[11px] px-2.5 py-1 uppercase tracking-wide`}
            >
              {verdict}
            </span>
          )}
        </div>
        <p className="text-[11px] font-bold text-black/40 flex-shrink-0">
          {new Date(session.created_date).toLocaleDateString()}
        </p>
      </div>

      {isEditing ? (
        <div className="p-5 space-y-4">
          {[
            { key: "idea_title", label: t("field_title") },
            { key: "idea_description", label: t("field_desc") },
            { key: "target_audience", label: t("field_audience") },
            { key: "monetization", label: t("field_monetization") },
          ].map(({ key, label }) => (
            <div key={key}>
              <label className="font-black text-sm uppercase block mb-1">{label}</label>
              <textarea
                className="w-full border-4 border-black p-3 font-bold text-sm focus:outline-none focus:shadow-[4px_4px_0px_0px_#facc15] min-h-[60px] resize-y"
                value={editData[key]}
                onChange={(e) => setEditData((prev) => ({ ...prev, [key]: e.target.value }))}
              />
            </div>
          ))}
          <div>
            <label className="font-black text-sm uppercase block mb-1">{t("field_prompt")}</label>
            <textarea
              className="w-full border-4 border-black p-3 font-bold text-sm focus:outline-none focus:shadow-[4px_4px_0px_0px_#facc15] min-h-[120px] resize-y"
              value={editData.final_prompt}
              onChange={(e) => setEditData((prev) => ({ ...prev, final_prompt: e.target.value }))}
            />
          </div>
          <div className="flex gap-3 flex-wrap">
            <motion.button
              onClick={onSaveEdit}
              className="bg-green-400 border-4 border-black font-black uppercase px-6 py-3 flex items-center gap-2"
              style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
              whileHover={{ x: 2, y: 2, boxShadow: "2px 2px 0px 0px rgba(0,0,0,1)" }}
              whileTap={{ x: 4, y: 4, boxShadow: "0px 0px 0px 0px rgba(0,0,0,1)" }}
            >
              <CheckCircle className="w-4 h-4" /> {t("save")}
            </motion.button>
            <motion.button
              onClick={onCancelEdit}
              className="bg-white border-4 border-black font-black uppercase px-6 py-3 flex items-center gap-2"
              style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
              whileHover={{ x: 2, y: 2, boxShadow: "2px 2px 0px 0px rgba(0,0,0,1)" }}
              whileTap={{ x: 4, y: 4, boxShadow: "0px 0px 0px 0px rgba(0,0,0,1)" }}
            >
              <X className="w-4 h-4" /> {t("cancel")}
            </motion.button>
          </div>
        </div>
      ) : (
        <>
          <div className="p-5 flex-1">
            <h2 className="text-xl font-black uppercase leading-tight line-clamp-2 mb-2">
              {session.idea_title}
            </h2>
            <p className="font-bold text-sm text-black/60 line-clamp-2">
              {session.idea_description || "—"}
            </p>
          </div>

          <div className="border-t-4 border-black p-3 flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleDetail}
              aria-expanded={detailOpen}
              className="flex items-center gap-1.5 border-[3px] border-black bg-white font-black uppercase text-[11px] px-2.5 py-1.5 hover:bg-gray-50"
            >
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${detailOpen ? "rotate-180" : ""}`}
              />
              {t("archive_detail")}
            </button>
            <div className="ml-auto flex items-center gap-2">
              {session.final_prompt && (
                <IconButton onClick={onExport} label={t("export_txt")} color="bg-blue-400">
                  <Download className="w-4 h-4" />
                </IconButton>
              )}
              <IconButton onClick={onStartEdit} label={t("edit")} color="bg-yellow-400">
                <Edit3 className="w-4 h-4" />
              </IconButton>
              <IconButton onClick={onDelete} label={t("delete")} color="bg-red-400">
                <Trash2 className="w-4 h-4" />
              </IconButton>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {detailOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="border-t-4 border-black p-4 space-y-3">
                  <div className="grid sm:grid-cols-2 gap-3">
                    {session.target_audience && (
                      <div className="bg-white border-[3px] border-black p-3">
                        <span className="bg-yellow-400 border-2 border-black font-black text-[10px] uppercase px-1.5 py-0.5 inline-block mb-1">
                          {t("field_audience")}
                        </span>
                        <p className="font-bold text-sm">{session.target_audience}</p>
                      </div>
                    )}
                    {session.monetization && (
                      <div className="bg-white border-[3px] border-black p-3">
                        <span className="bg-pink-400 border-2 border-black font-black text-[10px] uppercase px-1.5 py-0.5 inline-block mb-1">
                          {t("field_monetization")}
                        </span>
                        <p className="font-bold text-sm">{session.monetization}</p>
                      </div>
                    )}
                  </div>

                  {(hasResearch(session) || session.verdict_reason) && (
                    <ResearchPanel research={session} t={t} />
                  )}

                  {session.roadmap?.length > 0 && (
                    <div>
                      <p className="font-black text-[10px] uppercase mb-1">{t("roadmap_title")}</p>
                      <ol className="space-y-1.5">
                        {session.roadmap.map((step, i) => (
                          <li key={i} className="flex gap-2 items-start">
                            <span className="bg-black text-white font-black text-[10px] w-5 h-5 flex items-center justify-center flex-shrink-0">
                              {i + 1}
                            </span>
                            <div className="min-w-0">
                              <p className="font-black text-xs uppercase leading-tight">{step.title}</p>
                              <p className="font-bold text-[11px] text-black/60 leading-snug">
                                {[step.timeframe, step.cost].filter(Boolean).join(" · ")}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {session.ab_test_plan && (
                    <div className="bg-yellow-400 border-[3px] border-black p-3">
                      <p className="font-black text-[10px] uppercase mb-1">{t("sales_ab_plan")}</p>
                      <p className="font-bold text-xs whitespace-pre-wrap">{session.ab_test_plan}</p>
                    </div>
                  )}

                  {session.final_prompt && (
                    <div>
                      <p className="font-black text-[10px] uppercase mb-1">{t("field_prompt")}</p>
                      <div className="bg-gray-50 border-[3px] border-black p-3 max-h-56 overflow-y-auto">
                        <p className="font-bold text-xs leading-relaxed whitespace-pre-wrap">
                          {session.final_prompt}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </motion.div>
  );
}