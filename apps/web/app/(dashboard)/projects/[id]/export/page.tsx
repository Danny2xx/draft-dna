"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Download, FileText, Loader2, CheckCircle2, Info } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";
import { projectsApi, exportApi } from "@/lib/api";
import { downloadBlob } from "@/lib/utils";
import type { Project } from "@/types";

export default function ExportPage() {
  const { id } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [options, setOptions] = useState({ include_references: true, include_appendix: false, include_ai_disclosure: false });
  const [exporting, setExporting] = useState<"docx" | "pdf" | null>(null);
  const [done, setDone] = useState<string | null>(null);

  useEffect(() => {
    projectsApi.get(Number(id)).then(setProject);
  }, [id]);

  const handleExport = async (format: "docx" | "pdf") => {
    setExporting(format);
    setDone(null);
    try {
      const blob = await (format === "docx" ? exportApi.docx : exportApi.pdf)(Number(id), { format, ...options });
      downloadBlob(new Blob([blob], { type: format === "docx" ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document" : "application/pdf" }), `${project?.title || "document"}.${format}`);
      setDone(format);
    } catch (e) {
      console.error(e);
    } finally {
      setExporting(null);
    }
  };

  if (!project) return <div className="p-6"><div className="h-64 bg-slate-100 rounded-xl animate-pulse" /></div>;

  return (
    <div>
      <TopBar title="Export Document" subtitle={project.title} />
      <div className="p-6 max-w-xl mx-auto space-y-6 animate-fade-in">
        <Link href={`/projects/${id}`} className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
          <ChevronLeft className="w-4 h-4" /> Back to project
        </Link>

        <div className="bg-white rounded-xl border shadow-sm p-6">
          <h2 className="text-lg font-semibold mb-1">Export options</h2>
          <p className="text-sm text-slate-500 mb-6">Choose what to include in your exported document</p>

          <div className="space-y-4 mb-6">
            {[
              { key: "include_references", label: "Include reference list", desc: "Add a formatted reference list at the end" },
              { key: "include_appendix", label: "Include source appendix", desc: "List all uploaded sources used" },
              { key: "include_ai_disclosure", label: "Include AI use disclosure", desc: "Add an optional AI-use statement (some universities require this)" },
            ].map(({ key, label, desc }) => (
              <label key={key} className="flex items-start gap-3 cursor-pointer group">
                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center mt-0.5 transition-colors ${options[key as keyof typeof options] ? "bg-purple-600 border-purple-600" : "border-slate-300 group-hover:border-purple-400"}`}
                  onClick={() => setOptions(o => ({ ...o, [key]: !o[key as keyof typeof options] }))}>
                  {options[key as keyof typeof options] && <CheckCircle2 className="w-3 h-3 text-white" />}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-700">{label}</p>
                  <p className="text-xs text-slate-400">{desc}</p>
                </div>
              </label>
            ))}
          </div>

          {options.include_ai_disclosure && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 flex items-start gap-2">
              <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-blue-600">
                Disclosure will state: "AI tools were used to support planning, structure, and citation organisation. The argument, source selection, and final content were reviewed and approved by the author."
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              size="lg"
              onClick={() => handleExport("docx")}
              disabled={!!exporting}
              className="flex-col h-20 gap-1"
            >
              {exporting === "docx" ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />}
              <span className="text-sm">{exporting === "docx" ? "Exporting..." : done === "docx" ? "Downloaded!" : "Export DOCX"}</span>
            </Button>
            <Button
              size="lg"
              onClick={() => handleExport("pdf")}
              disabled={!!exporting}
              className="flex-col h-20 gap-1"
            >
              {exporting === "pdf" ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
              <span className="text-sm">{exporting === "pdf" ? "Exporting..." : done === "pdf" ? "Downloaded!" : "Export PDF"}</span>
            </Button>
          </div>

          {done && (
            <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <p className="text-sm text-green-700">Your {done.toUpperCase()} has been downloaded. Check your downloads folder.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
