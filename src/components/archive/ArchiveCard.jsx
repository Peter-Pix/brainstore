import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, CheckCircle, Download, Edit3, Trash2, X } from "lucide-react";
import ArchiveMetrics from "@/components/archive/ArchiveMetrics";
import { formatScore, totalScore } from "@/lib/scoring";

const DIFFICULTY_STYLES = {
  low: "bg-green-400",
  medium: "bg-yellow-400",
  high: "bg-red-400",
};

function IconButton({ onClick, label, color, children, disabled }) {
  return (
    <button
      type="button"
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`${color} w-9 h-9 border-[3px] border-black flex items-center justify-center transition-transform disabled:opacity-30 disabled:cursor-not-allowed enabled:hover:translate-x-[1px] enabled:hover:translate-y-[1px] enabled:active:translate-x-[2px] enabled:active:translate-y-[2px]`}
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
  language,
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
}) {
  const difficulty = DIFFICULTY_STYLES[session.difficulty] ? session.difficulty : null;
  const score = totalScore(session.scores);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ delay: index * 0.05 }}
      className={`flex flex-col h-full border-4 border-black ${selected ? "bg-yellow-50" : "bg-white"} ${isEditing ? "sm:col-span-2" : ""}`}
      style={{ boxShadow: selected ? "8px 8px 0px 0px #facc15" : "8px 8px 0px 0px rgba(0,0,0,1)" }}
    >
      <div className="flex items-start justify-between gap-3 p-4 pb-0 sm:p-5 sm:pb-0">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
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
          {score !== null && (
            <span className="bg-black text-white border-[3px] border-black font-black text-[11px] px-2.5 py-1 uppercase tracking-wide tabular-nums">
              {formatScore(score, language)} / 10
            </span>
          )}
          {difficulty && (
            <span
              className={`${DIFFICULTY_STYLES[difficulty]} border-[3px] border-black font-black text-[10px] sm:text-[11px] px-2 py-1 uppercase tracking-wide`}
            >
              {t(`dash_difficulty_${difficulty}`)}
            </span>
          )}
          {session.business_type && (
            <span className="bg-white border-[3px] border-black font-black text-[10px] sm:text-[11px] px-2 py-1 uppercase tracking-wide break-words">
              {session.business_type}
            </span>
          )}
        </div>
        <p className="text-[11px] font-bold text-black/40 flex-shrink-0">
          {new Date(session.created_date).toLocaleDateString()}
        </p>
      </div>

      {isEditing ? (
        <div className="p-4 space-y-4 sm:p-5">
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
          <div className="p-4 flex-1 sm:p-5">
            <Link to={`/projekt/${session.id}`} className="block group">
              <h2 className="text-lg sm:text-xl font-black uppercase leading-snug line-clamp-2 mb-2 break-words group-hover:underline decoration-4 underline-offset-4">
                {session.idea_title}
              </h2>
              <p className="font-bold text-sm text-black/55 leading-relaxed break-words">
                {session.idea_description || "—"}
              </p>
            </Link>
          </div>

          <ArchiveMetrics session={session} t={t} />

          <div className="border-t-4 border-black p-3 flex items-center gap-2 flex-wrap">
            <Link
              to={`/projekt/${session.id}`}
              className="flex items-center gap-1.5 border-[3px] border-black bg-black text-white font-black uppercase text-[11px] px-2.5 py-1.5 hover:bg-yellow-400 hover:text-black"
            >
              {t("project_open")} <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <div className="ml-auto flex items-center gap-2">
              <IconButton
                onClick={onExport}
                label={t("export_txt")}
                color="bg-blue-400"
                disabled={!session.final_prompt}
              >
                <Download className="w-4 h-4" />
              </IconButton>
              <IconButton onClick={onStartEdit} label={t("edit")} color="bg-yellow-400">
                <Edit3 className="w-4 h-4" />
              </IconButton>
              <IconButton onClick={onDelete} label={t("delete")} color="bg-red-400">
                <Trash2 className="w-4 h-4" />
              </IconButton>
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
}