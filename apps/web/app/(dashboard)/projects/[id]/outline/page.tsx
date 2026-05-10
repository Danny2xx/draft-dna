"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Wand2, Loader2, CheckCircle2, Edit3, ArrowRight } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { projectsApi, draftingApi, sectionsApi } from "@/lib/api";
import type { Project, DraftSection } from "@/types";

export default function OutlinePage() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [project, setProject] = useState<Project | null>(null);
  const [sections, setSections] = useState<DraftSection[]>([]);
  const [outline, setOutline] = useState<any>(null);
  const [generating, setGenerating] = useState(false);
  const [applying, setApplying] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      projectsApi.get(Number(id)),
      sectionsApi.list(Number(id)).catch(() => []),
    ]).then(([p, s]) => {
      setProject(p);
      setSections(Array.isArray(s) ? s : []);
      if (p.outline_json) setOutline(p.outline_json);
    }).catch(() => toast("Failed to load project", "error"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const result = await draftingApi.generateOutline(Number(id));
      setOutline(result);
      toast("Outline generated");
    } catch (e: any) {
      toast(e?.response?.data?.detail || "Failed to generate outline", "error");
    } finally {
      setGenerating(false);
    }
  };

  const handleApplyOutline = async () => {
    if (!outline?.sections) return;
    setApplying(true);
    try {
      for (let i = 0; i < outline.sections.length; i++) {
        const s = outline.sections[i];
        await sectionsApi.create(Number(id), {
          title: s.title,
          section_order: i,
          target_word_count: s.word_count || 300,
          purpose: s.purpose,
          marking_criteria: s.marking_criteria,
        });
      }
      toast("Outline applied — sections created");
      router.push(`/projects/${id}/editor`);
    } catch {
      toast("Failed to apply outline", "error");
    } finally {
      setApplying(false);
    }
  };

  if (loading || !project) return <div className="p-6"><div className="h-64 bg-slate-100 rounded-xl animate-pulse" /></div>;

  return (
    <div>
      <TopBar title="Outline Generator" subtitle={project.title} />
      <div className="p-6 max-w-3xl mx-auto space-y-6 animate-fade-in">
        <Link href={`/projects/${id}`} className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
          <ChevronLeft className="w-4 h-4" /> Back to project
        </Link>

        <div className="bg-white rounded-xl border shadow-sm p-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold">Document outline</h2>
              <p className="text-sm text-slate-500 mt-1">
                AI generates a structure based on your brief, rubric, topic, and word count.
              </p>
            </div>
            <Button onClick={handleGenerate} disabled={generating}>
              {generating ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Generating...</> : <><Wand2 className="w-4 h-4 mr-2" />{outline ? "Regenerate" : "Generate outline"}</>}
            </Button>
          </div>

          {!outline ? (
            <div className="text-center py-12 text-slate-400">
              <Wand2 className="w-12 h-12 mx-auto mb-3 text-slate-200" />
              <p className="text-sm">Click "Generate outline" to create a document structure</p>
              <p className="text-xs mt-1">Based on your topic, word count, and uploaded brief</p>
            </div>
          ) : (
            <div className="space-y-3">
              {outline.summary && (
                <div className="bg-purple-50 border border-purple-100 rounded-lg p-3 mb-4">
                  <p className="text-sm text-purple-700">{outline.summary}</p>
                </div>
              )}
              {outline.sections?.map((s: any, i: number) => (
                <div key={i} className="border rounded-lg p-4 hover:border-purple-200 transition-colors">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-600 text-xs font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                      <span className="font-medium text-slate-800">{s.title}</span>
                    </div>
                    <span className="text-xs text-slate-400 flex-shrink-0">{s.word_count || 300} words</span>
                  </div>
                  {s.purpose && <p className="text-sm text-slate-500 ml-8">{s.purpose}</p>}
                  {s.marking_criteria && (
                    <p className="text-xs text-purple-600 ml-8 mt-1 bg-purple-50 inline-block px-2 py-0.5 rounded">{s.marking_criteria}</p>
                  )}
                </div>
              ))}

              <div className="pt-4 border-t flex items-center justify-between">
                <p className="text-sm text-slate-500">
                  {outline.sections?.length || 0} sections · {outline.sections?.reduce((acc: number, s: any) => acc + (s.word_count || 300), 0).toLocaleString()} words total
                </p>
                <Button onClick={handleApplyOutline} disabled={applying}>
                  {applying ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Applying...</> : <>Apply outline <ArrowRight className="w-4 h-4 ml-2" /></>}
                </Button>
              </div>
            </div>
          )}
        </div>

        {sections.length > 0 && (
          <div className="bg-white rounded-xl border shadow-sm p-6">
            <h3 className="font-semibold mb-4">Current sections ({sections.length})</h3>
            <div className="space-y-2">
              {sections.map(s => (
                <div key={s.id} className="flex items-center gap-3 p-3 rounded-lg border">
                  <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-500 text-xs flex items-center justify-center flex-shrink-0">{s.section_order + 1}</span>
                  <span className="text-sm font-medium text-slate-700 flex-1">{s.title}</span>
                  <span className="text-xs text-slate-400">{s.target_word_count}w</span>
                  {s.content && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                </div>
              ))}
            </div>
            <div className="mt-4">
              <Link href={`/projects/${id}/editor`}>
                <Button variant="outline" className="w-full">
                  <Edit3 className="w-4 h-4 mr-2" />Open writing workspace
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
