"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Upload, Loader2, CheckCircle2, ArrowRight, FileText } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";
import { projectsApi, uploadsApi } from "@/lib/api";
import type { Project } from "@/types";

export default function BriefPage() {
  const { id } = useParams();
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [uploadingBrief, setUploadingBrief] = useState(false);
  const [uploadingRubric, setUploadingRubric] = useState(false);

  useEffect(() => {
    projectsApi.get(Number(id)).then(setProject);
  }, [id]);

  const handleFile = async (type: "brief" | "rubric", file: File) => {
    const setter = type === "brief" ? setUploadingBrief : setUploadingRubric;
    setter(true);
    const fd = new FormData();
    fd.append("file", file);
    if (type === "brief") await uploadsApi.uploadBrief(Number(id), fd);
    else await uploadsApi.uploadRubric(Number(id), fd);
    const updated = await projectsApi.get(Number(id));
    setProject(updated);
    setter(false);
  };

  if (!project) return <div className="p-6"><div className="h-64 bg-slate-100 rounded-xl animate-pulse" /></div>;

  return (
    <div>
      <TopBar title="Brief & Rubric" subtitle={project.title} />
      <div className="p-6 max-w-2xl mx-auto space-y-6 animate-fade-in">
        <Link href={`/projects/${id}`} className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
          <ChevronLeft className="w-4 h-4" /> Back to project
        </Link>

        <div className="bg-white rounded-xl border shadow-sm p-6 space-y-6">
          <div>
            <h2 className="text-lg font-semibold mb-1">Upload assignment materials</h2>
            <p className="text-sm text-slate-500">The system will extract requirements, marking criteria, and structure guidance.</p>
          </div>

          {[
            { type: "brief" as const, label: "Assignment Brief", desc: "Task description, topic, and requirements", text: project.brief_text, loading: uploadingBrief },
            { type: "rubric" as const, label: "Marking Rubric", desc: "Marking criteria and grade descriptors", text: project.rubric_text, loading: uploadingRubric },
          ].map(({ type, label, desc, text, loading }) => (
            <div key={type}>
              <h3 className="font-medium text-slate-700 mb-1">{label}</h3>
              <p className="text-xs text-slate-400 mb-3">{desc}</p>
              {text ? (
                <div className="border border-green-200 bg-green-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-medium text-green-700">{label} uploaded</span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-3">{text}</p>
                </div>
              ) : (
                <label className="block border-2 border-dashed border-slate-200 rounded-lg p-6 text-center hover:border-purple-300 cursor-pointer transition-colors">
                  <input type="file" className="hidden" accept=".pdf,.docx,.txt" onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(type, f); }} />
                  {loading ? <Loader2 className="w-6 h-6 animate-spin text-purple-500 mx-auto mb-2" /> : <Upload className="w-6 h-6 text-slate-400 mx-auto mb-2" />}
                  <p className="text-sm text-slate-500">{loading ? "Extracting text..." : `Click to upload ${label}`}</p>
                  <p className="text-xs text-slate-400 mt-1">PDF, DOCX, or TXT</p>
                </label>
              )}
            </div>
          ))}

          <div className="pt-4 flex justify-end">
            <Link href={`/projects/${id}/outline`}>
              <Button>
                Continue to outline
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
