import { useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import ProjectPdfDocument from "@/components/project/pdf/ProjectPdfDocument";
import { exportProjectPdf, pdfFileName } from "@/lib/projectPdf";
import { generateDossier } from "@/lib/dossier";

export default function ExportPdfButton({ session, t, language }) {
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState("copy");
  const [cached, setCached] = useState(null);
  const [dossier, setDossier] = useState(null);
  const [salesVariant, setSalesVariant] = useState(null);

  const run = async () => {
    setBusy(true);
    setStage("copy");
    try {
      const reuse = cached && cached.stamp === session.updated_date ? cached.copy : null;
      const copy = reuse || (await generateDossier({ session, language }));
      if (!reuse) setCached({ copy, stamp: session.updated_date });
      const chosen = session.chosen_variant_id
        ? await base44.entities.SalesVariant.get(session.chosen_variant_id).catch(() => null)
        : null;
      setSalesVariant(chosen);
      setDossier(copy);
      setStage("pdf");
      await document.fonts.ready;
      await new Promise((resolve) => setTimeout(resolve, 240));
      await exportProjectPdf({
        rootId: "project-pdf-root",
        fileName: pdfFileName(session.idea_title),
        title: session.idea_title,
      });
      toast.success(t("pdf_done"));
    } catch (error) {
      toast.error(t("error_generic"));
    }
    setBusy(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={run}
        disabled={busy}
        className="inline-flex items-center gap-2 border-4 border-black bg-black text-white font-black uppercase text-xs px-4 py-2 disabled:opacity-60"
        style={{ boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" }}
      >
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
        {busy ? (stage === "copy" ? t("pdf_writing") : t("pdf_exporting")) : t("pdf_export")}
      </button>

      {dossier && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: -12000,
            top: 0,
            width: 794,
            pointerEvents: "none",
          }}
        >
          <ProjectPdfDocument
            session={session}
            dossier={dossier}
            salesVariant={salesVariant}
            t={t}
            language={language}
          />
        </div>
      )}
    </>
  );
}