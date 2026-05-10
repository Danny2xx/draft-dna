"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronLeft, Upload, FileText, BookOpen, BarChart3,
  Shield, Download, List, Edit3, Loader2, CheckCircle2,
  ChevronRight, Clock, Sparkles, AlertCircle
} from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { projectsApi, uploadsApi, sectionsApi } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { Project, DraftSection } from "@/types";

const steps = [
  { id: "brief",        label: "Brief & Rubric",       icon: Upload,    desc: "Upload assignment materials" },
  { id: "sources",      label: "Add Sources",          icon: BookOpen,  desc: "Upload and index sources" },
  { id: "outline",      label: "Generate Outline",     icon: List,      desc: "Structure your document" },
  { id: "editor",       label: "Writing Workspace",    icon: Edit3,     desc: "Draft section by section" },
  { id: "citations",    label: "Citations",            icon: BookOpen,  desc: "Check and generate references" },
  { id: "quality",      label: "Quality Report",       icon: BarChart3, desc: "Score your draft" },
  { id: "authenticity", label: "Authenticity Report",  icon: Shield,    desc: "Check originality" },
  { id: "export",       label: "Export",               icon: Download,  desc: "Download your document" },
  { id: "history",      label: "Version History",      icon: Clock,     desc: "Track all changes" },
];

export default function ProjectDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [project, setProject] = useState<Project | null>(null);
  const [sections, setSections] = useState<DraftSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingBrief, setUploadingBrief] = useState(false);
  const [uploadingRubric, setUploadingRubric] = useState(false);

  useEffect(() => {
    Promise.all([
      projectsApi.get(Number(id)),
      sectionsApi.list(Number(id)).catch(() => []),
    ]).then(([p, s]) => {
      setProject(p);
      setSections(Array.isArray(s) ? s : []);
    }).catch(() => router.push("/projects"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBriefUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploadingBrief(true);
    try {
      const fd = new FormData(); fd.append("file", file);
      await uploadsApi.uploadBrief(Number(id), fd);
      const updated = await projectsApi.get(Number(id));
      setProject(updated);
      toast("Brief uploaded and extracted");
    } catch { toast("Failed to upload brief", "error"); }
    finally { setUploadingBrief(false); }
  };

  const handleRubricUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploadingRubric(true);
    try {
      const fd = new FormData(); fd.append("file", file);
      await uploadsApi.uploadRubric(Number(id), fd);
      const updated = await projectsApi.get(Number(id));
      setProject(updated);
      toast("Rubric uploaded and extracted");
    } catch { toast("Failed to upload rubric", "error"); }
    finally { setUploadingRubric(false); }
  };

  if (loading || !project) {
    return (
      <div className="p-6">
        <div className="skeleton h-8 w-48 mb-6" />
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="skeleton h-48" />
            <div className="skeleton h-32" />
          </div>
          <div className="space-y-4">
            {[1,2,3].map(i => <div key={i} className="skeleton h-16" />)}
          </div>
        </div>
      </div>
    );
  }

  const completedSections = sections.filter(s => s.content && s.content.length > 0).length;
  const progress = sections.length > 0 ? Math.round((completedSections / sections.length) * 100) : 0;

  const modeColor = project.mode === "academic" ? "#7c3aed" : project.mode === "professional" ? "#0ea5e9" : "#f59e0b";
  const modeBg = project.mode === "academic" ? "#f5f3ff" : project.mode === "professional" ? "#f0f9ff" : "#fffbeb";

  return (
    <div className="min-h-screen" style={{ background: "var(--background)" }}>
      <TopBar breadcrumbs={[
        { label: "My Projects", href: "/projects" },
        { label: project.title },
      ]} />

      <div className="p-6 max-w-7xl mx-auto animate-fade-up">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-start gap-4">
            <Link href="/projects" className="mt-1 w-8 h-8 rounded-lg bg-white border flex items-center justify-center hover:bg-slate-50 transition-colors">
              <ChevronLeft className="w-4 h-4 text-slate-500" />
            </Link>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-xl font-bold text-slate-800">{project.title}</h1>
                <span className="badge-purple capitalize">{project.mode}</span>
              </div>
              <p className="text-sm text-slate-400 capitalize">
                {project.document_type.replace(/_/g, " ")} · {project.word_count_target.toLocaleString()} words · {project.referencing_style}
              </p>
            </div>
          </div>
          <Link href={`/projects/${id}/editor`}>
            <Button className="gap-2 shadow-sm">
              <Edit3 className="w-4 h-4" />Open editor
            </Button>
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left: project details */}
          <div className="lg:col-span-2 space-y-5">
            {/* Project info card */}
            <div className="card-elevated p-6">
              <h3 className="font-semibold text-slate-800 mb-4 text-sm">Project Details</h3>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: "Document type", value: project.document_type.replace(/_/g, " ") },
                  { label: "Word count",    value: `${project.word_count_target.toLocaleString()} words` },
                  { label: "Referencing",  value: project.referencing_style },
                  { label: "Mode",         value: project.mode },
                  { label: "Status",       value: project.status.replace(/_/g, " ") },
                  { label: "Created",      value: formatDate(project.created_at) },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wide">{label}</p>
                    <p className="text-sm font-medium text-slate-700 mt-0.5 capitalize">{value}</p>
                  </div>
                ))}
              </div>

              {(project.topic || project.main_argument) && (
                <div className="mt-4 pt-4 border-t border-slate-50 space-y-3">
                  {project.topic && (
                    <div>
                      <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wide mb-1">Topic</p>
                      <p className="text-sm text-slate-700">{project.topic}</p>
                    </div>
                  )}
                  {project.main_argument && (
                    <div>
                      <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wide mb-1">Main argument</p>
                      <div className="bg-slate-50 rounded-xl p-3 border-l-2 border-purple-400">
                        <p className="text-sm text-slate-700 italic">"{project.main_argument}"</p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Assignment materials */}
            <div className="card-elevated p-6">
              <h3 className="font-semibold text-slate-800 mb-4 text-sm">Assignment Materials</h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { type: "brief" as const,  label: "Assignment Brief", text: project.brief_text,  uploading: uploadingBrief,  handler: handleBriefUpload },
                  { type: "rubric" as const, label: "Marking Rubric",   text: project.rubric_text, uploading: uploadingRubric, handler: handleRubricUpload },
                ].map(({ label, text, uploading, handler }) => (
                  <div key={label} className={`rounded-2xl border-2 p-5 text-center transition-all ${text ? "border-emerald-200 bg-emerald-50/50" : "border-dashed border-slate-200 hover:border-purple-300 hover:bg-purple-50/30"}`}>
                    {text ? (
                      <div className="text-emerald-600">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-2">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                        <p className="text-sm font-semibold">{label}</p>
                        <p className="text-xs text-emerald-500 mt-0.5">Uploaded & extracted</p>
                      </div>
                    ) : (
                      <label className="cursor-pointer block">
                        <input type="file" className="hidden" accept=".pdf,.docx,.txt" onChange={handler} />
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-2">
                          {uploading ? <Loader2 className="w-5 h-5 text-purple-500 animate-spin" /> : <Upload className="w-5 h-5 text-slate-400" />}
                        </div>
                        <p className="text-sm font-medium text-slate-600">{uploading ? "Extracting..." : `Upload ${label}`}</p>
                        <p className="text-xs text-slate-400 mt-0.5">PDF, DOCX, TXT</p>
                      </label>
                    )}
                  </div>
                ))}
              </div>

              {project.mode === "academic" && !project.brief_text && (
                <div className="mt-3 flex items-start gap-2 text-xs text-amber-600 bg-amber-50 rounded-xl p-3 border border-amber-200">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                  Uploading your brief improves outline and section generation accuracy.
                </div>
              )}
            </div>

            {/* Draft progress */}
            {sections.length > 0 && (
              <div className="card-elevated p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-slate-800 text-sm">Draft Progress</h3>
                  <span className="text-2xl font-black" style={{ color: "#7c3aed" }}>{progress}%</span>
                </div>
                <div className="progress-track mb-4">
                  <div className="progress-fill" style={{ width: `${progress}%` }} />
                </div>
                <div className="space-y-2">
                  {sections.map(s => (
                    <div key={s.id} className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${s.content ? "bg-emerald-500" : "bg-slate-100"}`}>
                        {s.content ? <CheckCircle2 className="w-3 h-3 text-white" /> : <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />}
                      </div>
                      <span className={`text-sm flex-1 ${s.content ? "text-slate-700" : "text-slate-400"}`}>{s.title}</span>
                      <span className="text-xs text-slate-400">{s.target_word_count}w</span>
                    </div>
                  ))}
                </div>
                <Link href={`/projects/${id}/editor`} className="block mt-4">
                  <Button variant="outline" className="w-full gap-2">
                    <Edit3 className="w-3.5 h-3.5" />Continue writing
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Right: workflow steps */}
          <div>
            <h3 className="font-semibold text-slate-800 text-sm mb-3">Project Workflow</h3>
            <div className="space-y-2">
              {steps.map(({ id: stepId, label, icon: Icon, desc }, index) => (
                <Link key={stepId} href={`/projects/${id}/${stepId}`}>
                  <div className="workflow-step group">
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 transition-all"
                      style={{ background: "#f5f3ff" }}>
                      <Icon className="w-3.5 h-3.5 transition-colors" style={{ color: "#7c3aed" }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-700 group-hover:text-purple-700 transition-colors">{label}</p>
                      <p className="text-xs text-slate-400">{desc}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-purple-500 transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
