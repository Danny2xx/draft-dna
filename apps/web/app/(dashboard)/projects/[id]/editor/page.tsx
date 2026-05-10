"use client";
import { useEffect, useState, useRef, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Wand2, Loader2, Save, Sparkles, BookOpen, BarChart3,
  CheckCircle2, AlertCircle, Plus, FileText, Info
} from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { projectsApi, sectionsApi, draftingApi, uploadsApi, citationsApi } from "@/lib/api";
import type { Project, DraftSection } from "@/types";

const IMPROVE_OPTIONS = [
  { label: "Make more critical", value: "Make this more critically analytical and evaluative" },
  { label: "Simplify", value: "Simplify the language while keeping the meaning clear" },
  { label: "Expand", value: "Expand this section with more detail and examples" },
  { label: "Shorten", value: "Make this more concise without losing key points" },
  { label: "More like my style", value: "Rewrite this to better match my personal writing style" },
  { label: "Add example", value: "Add a concrete practical example to illustrate the main point" },
];

export default function EditorPage() {
  const { id } = useParams();
  const { toast } = useToast();
  const [project, setProject] = useState<Project | null>(null);
  const [sections, setSections] = useState<DraftSection[]>([]);
  const [activeSection, setActiveSection] = useState<DraftSection | null>(null);
  const [content, setContent] = useState("");
  const [generating, setGenerating] = useState(false);
  const [improving, setImproving] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [styleScore, setStyleScore] = useState<number | null>(null);
  const [lastGenResult, setLastGenResult] = useState<any>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [uploadingSource, setUploadingSource] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [addingSection, setAddingSection] = useState(false);
  const [sources, setSources] = useState<any[]>([]);
  const autoSaveTimer = useRef<any>(null);

  useEffect(() => {
    Promise.all([
      projectsApi.get(Number(id)),
      sectionsApi.list(Number(id)).catch(() => []),
      citationsApi.getSources(Number(id)).catch(() => []),
    ]).then(([p, s, src]) => {
      setProject(p);
      setSections(Array.isArray(s) ? s : []);
      setSources(Array.isArray(src) ? src : []);
      if (s && s.length > 0) {
        setActiveSection(s[0]);
        setContent(s[0].content || "");
      }
    }).catch(() => toast("Failed to load project", "error"));
  }, [id]);

  // Auto-save after 3 seconds of inactivity
  const scheduleAutoSave = useCallback((sectionId: number, text: string) => {
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(async () => {
      try {
        await sectionsApi.update(Number(id), sectionId, { content: text, status: "edited" });
        setDirty(false);
      } catch { /* silent auto-save failure */ }
    }, 3000);
  }, [id]);

  const handleContentChange = (text: string) => {
    setContent(text);
    setDirty(true);
    if (activeSection) scheduleAutoSave(activeSection.id, text);
  };

  const selectSection = (s: DraftSection) => {
    setActiveSection(s);
    setContent(s.content || "");
    setStyleScore(s.style_match_score || null);
    setLastGenResult(null);
    setDirty(false);
  };

  const handleSave = async () => {
    if (!activeSection) return;
    setSaving(true);
    try {
      const updated = await sectionsApi.update(Number(id), activeSection.id, { content, status: "edited" });
      setSections(ss => ss.map(s => s.id === updated.id ? { ...s, content: updated.content, status: updated.status } : s));
      setDirty(false);
      toast("Section saved");
    } catch {
      toast("Failed to save section", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleGenerate = async () => {
    if (!activeSection || !project) return;

    // Responsible AI check: academic mode requires notes or argument
    if (project.mode === "academic" && !project.user_notes && !project.main_argument) {
      toast("Academic mode requires your notes or main argument before generating. Edit your project to add them.", "warning");
      return;
    }

    setGenerating(true);
    setLastGenResult(null);
    try {
      const result = await draftingApi.generateSection(Number(id), { section_id: activeSection.id });
      setContent(result.section.content);
      setLastGenResult(result);
      setDirty(false);
      setSections(ss => ss.map(s => s.id === activeSection.id ? { ...s, content: result.section.content, status: "generated" } : s));
      toast("Section generated");
    } catch (e: any) {
      toast(e?.response?.data?.detail || "Failed to generate section", "error");
    } finally {
      setGenerating(false);
    }
  };

  const handleImprove = async (instruction: string) => {
    if (!activeSection) return;
    setImproving(true);
    try {
      const result = await draftingApi.improveSection(Number(id), { section_id: activeSection.id, instruction, content });
      setContent(result.content);
      setDirty(false);
      setSections(ss => ss.map(s => s.id === activeSection.id ? { ...s, content: result.content } : s));
      toast("Section improved");
    } catch (e: any) {
      toast(e?.response?.data?.detail || "Failed to improve section", "error");
    } finally {
      setImproving(false);
    }
  };

  const handleCheckStyle = async () => {
    if (!activeSection || !content) return;
    setGenerating(true);
    try {
      const result = await draftingApi.runStyleMatch(Number(id), { section_id: activeSection.id });
      setStyleScore(result.match_score);
      toast(`Style match: ${result.match_score}%`);
    } catch {
      toast("Style check failed", "error");
    } finally {
      setGenerating(false);
    }
  };

  const handleUploadSource = async () => {
    if (!sourceFile) return;
    setUploadingSource(true);
    try {
      const fd = new FormData();
      fd.append("file", sourceFile);
      fd.append("title", sourceFile.name.replace(/\.[^/.]+$/, ""));
      await uploadsApi.uploadSource(Number(id), fd);
      const updated = await citationsApi.getSources(Number(id)).catch(() => []);
      setSources(updated);
      setSourceFile(null);
      toast("Source uploaded and indexed");
    } catch (e: any) {
      toast(e?.response?.data?.detail || "Source upload failed", "error");
    } finally {
      setUploadingSource(false);
    }
  };

  const handleAddSection = async () => {
    if (!newSectionTitle.trim()) return;
    setAddingSection(true);
    try {
      const section = await sectionsApi.create(Number(id), {
        title: newSectionTitle,
        section_order: sections.length,
        target_word_count: 300,
      });
      setSections(ss => [...ss, section]);
      setNewSectionTitle("");
      toast("Section added");
    } catch {
      toast("Failed to add section", "error");
    } finally {
      setAddingSection(false);
    }
  };

  const wordCount = content.split(/\s+/).filter(Boolean).length;
  const unsupportedCount = (content.match(/\[UNSUPPORTED CLAIM\]/g) || []).length;

  if (!project) return <div className="p-6"><div className="h-96 bg-slate-100 rounded-xl animate-pulse" /></div>;

  return (
    <div className="h-screen flex flex-col">
      <TopBar title="Writing Workspace" subtitle={project.title} />
      <div className="flex-1 flex overflow-hidden">
        {/* Left: sections */}
        <div className="w-60 bg-white border-r flex flex-col overflow-y-auto">
          <div className="p-3 border-b">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Sections</p>
          </div>
          <div className="flex-1 p-2 space-y-1 overflow-y-auto">
            {sections.length === 0 && (
              <p className="text-xs text-slate-400 p-2 text-center">No sections yet. Generate an outline first.</p>
            )}
            {sections.map(s => (
              <button
                key={s.id}
                onClick={() => selectSection(s)}
                className={`w-full text-left p-2.5 rounded-lg text-xs transition-colors ${activeSection?.id === s.id ? "bg-purple-100 text-purple-700 font-medium" : "hover:bg-slate-50 text-slate-600"}`}
              >
                <div className="flex items-center gap-2">
                  {s.content ? <CheckCircle2 className="w-3 h-3 text-green-500 flex-shrink-0" /> : <div className="w-3 h-3 rounded-full border border-slate-300 flex-shrink-0" />}
                  <span className="line-clamp-2">{s.title}</span>
                </div>
                <p className="text-slate-400 mt-0.5">{s.target_word_count}w target</p>
              </button>
            ))}
          </div>
          <div className="p-2 border-t">
            <div className="flex gap-1">
              <input
                className="flex-1 text-xs px-2 py-1.5 rounded border border-slate-200 focus:outline-none focus:ring-1 focus:ring-purple-400"
                placeholder="New section..."
                value={newSectionTitle}
                onChange={e => setNewSectionTitle(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleAddSection()}
              />
              <button onClick={handleAddSection} disabled={addingSection || !newSectionTitle.trim()} className="p-1.5 rounded bg-purple-100 hover:bg-purple-200 transition-colors disabled:opacity-40">
                {addingSection ? <Loader2 className="w-3.5 h-3.5 text-purple-600 animate-spin" /> : <Plus className="w-3.5 h-3.5 text-purple-600" />}
              </button>
            </div>
          </div>
        </div>

        {/* Center: editor */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {activeSection ? (
            <>
              <div className="flex items-center justify-between p-4 border-b bg-white">
                <div>
                  <h2 className="font-semibold text-slate-800">{activeSection.title}</h2>
                  <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                    <span className={`text-xs ${wordCount > activeSection.target_word_count ? "text-green-600 font-medium" : "text-slate-400"}`}>
                      {wordCount} / {activeSection.target_word_count} words
                    </span>
                    {styleScore !== null && (
                      <Badge variant={styleScore >= 80 ? "success" : styleScore >= 65 ? "warning" : "danger"} className="text-xs">
                        Style: {styleScore}%
                      </Badge>
                    )}
                    {unsupportedCount > 0 && (
                      <Badge variant="warning" className="text-xs">
                        {unsupportedCount} unsupported claim{unsupportedCount > 1 ? "s" : ""}
                      </Badge>
                    )}
                    {dirty && <span className="text-xs text-slate-400 italic">Unsaved</span>}
                    {activeSection.status !== "empty" && (
                      <Badge variant="secondary" className="text-xs capitalize">{activeSection.status}</Badge>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={handleCheckStyle} disabled={generating || !content}>
                    <Sparkles className="w-3.5 h-3.5 mr-1" />Style
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleSave} disabled={saving || !dirty}>
                    {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5 mr-1" />}
                    {!saving && "Save"}
                  </Button>
                  <Button size="sm" onClick={handleGenerate} disabled={generating}>
                    {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : <Wand2 className="w-3.5 h-3.5 mr-1" />}
                    {content ? "Regenerate" : "Generate"}
                  </Button>
                </div>
              </div>

              {/* Responsible AI notice for academic mode with no notes */}
              {project.mode === "academic" && !project.user_notes && !project.main_argument && (
                <div className="mx-4 mt-3 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5 flex items-center gap-2">
                  <Info className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <p className="text-xs text-amber-700">Add your notes and main argument to the project before generating — academic mode requires your own ideas.</p>
                  <Link href={`/projects/${id}`} className="text-xs text-amber-700 font-medium underline ml-auto whitespace-nowrap">Edit project</Link>
                </div>
              )}

              <div className="flex-1 overflow-y-auto p-4 bg-slate-50">
                <Textarea
                  className="w-full bg-white rounded-xl border shadow-sm p-5 text-sm leading-relaxed resize-none focus-visible:ring-purple-500"
                  style={{ minHeight: "400px" }}
                  value={content}
                  onChange={e => handleContentChange(e.target.value)}
                  placeholder={`Write or generate the "${activeSection.title}" section here...\n\nTip: Click "Generate" to draft using your notes and sources. Auto-saves every 3 seconds.`}
                />

                {lastGenResult && (
                  <div className="mt-4 space-y-3">
                    {lastGenResult.citations_used?.length > 0 && (
                      <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                        <h4 className="text-xs font-semibold text-green-700 mb-2 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Citations used
                        </h4>
                        {lastGenResult.citations_used.map((c: any, i: number) => (
                          <div key={i} className="text-xs text-green-600 flex items-center gap-2 py-0.5">
                            <span className="font-medium">{c.in_text}</span>
                            <span>— {c.claim?.substring(0, 60)}...</span>
                            <Badge variant="success" className="ml-auto text-xs">{c.confidence}</Badge>
                          </div>
                        ))}
                      </div>
                    )}
                    {lastGenResult.unsupported_claims?.length > 0 && (
                      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                        <h4 className="text-xs font-semibold text-amber-700 mb-2 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" /> Unsupported claims — add a source or rewrite
                        </h4>
                        {lastGenResult.unsupported_claims.map((c: string, i: number) => (
                          <p key={i} className="text-xs text-amber-600 py-0.5">• {c.substring(0, 120)}</p>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Improve bar */}
              <div className="border-t bg-white p-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-slate-400">Improve:</span>
                  {IMPROVE_OPTIONS.map(({ label, value }) => (
                    <button
                      key={label}
                      onClick={() => handleImprove(value)}
                      disabled={improving || !content}
                      className="text-xs px-3 py-1.5 rounded-full border border-slate-200 hover:border-purple-400 hover:bg-purple-50 hover:text-purple-700 transition-colors disabled:opacity-40"
                    >
                      {improving ? <Loader2 className="w-3 h-3 animate-spin" /> : label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-center p-8">
              <div>
                <FileText className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                <h3 className="font-medium text-slate-500">No sections yet</h3>
                <p className="text-sm text-slate-400 mt-1 mb-4">Generate an outline first to create sections</p>
                <Link href={`/projects/${id}/outline`}>
                  <Button>Generate outline</Button>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Right: sources & tools */}
        <div className="w-56 bg-white border-l flex flex-col overflow-y-auto">
          <div className="p-3 border-b">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Sources ({sources.length})</p>
          </div>
          <div className="p-3 flex-1">
            {sources.length > 0 && (
              <div className="space-y-2 mb-3">
                {sources.map((s: any) => (
                  <div key={s.id} className="bg-slate-50 rounded-lg p-2 border text-xs">
                    <p className="font-medium text-slate-700 truncate">{s.title}</p>
                    {s.author && <p className="text-slate-400">{s.author}{s.year ? `, ${s.year}` : ""}</p>}
                  </div>
                ))}
              </div>
            )}
            <div className="border-2 border-dashed border-slate-200 rounded-lg p-3 text-center hover:border-purple-300 transition-colors">
              <label className="cursor-pointer">
                <input type="file" className="hidden" accept=".pdf,.docx,.txt" onChange={e => setSourceFile(e.target.files?.[0] || null)} />
                <BookOpen className="w-5 h-5 text-slate-300 mx-auto mb-1" />
                <p className="text-xs text-slate-400">Upload source</p>
              </label>
            </div>
            {sourceFile && (
              <div className="mt-2">
                <p className="text-xs text-slate-600 truncate">{sourceFile.name}</p>
                <Button size="sm" className="w-full mt-1" onClick={handleUploadSource} disabled={uploadingSource}>
                  {uploadingSource ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : null}
                  {uploadingSource ? "Indexing..." : "Index source"}
                </Button>
              </div>
            )}
            <div className="mt-3 space-y-2">
              <Link href={`/projects/${id}/sources`}>
                <Button variant="outline" size="sm" className="w-full text-xs">Manage sources</Button>
              </Link>
              <Link href={`/projects/${id}/citations`}>
                <Button variant="outline" size="sm" className="w-full text-xs">Check citations</Button>
              </Link>
            </div>
          </div>
          <div className="p-3 border-t space-y-2">
            <Link href={`/projects/${id}/quality`}>
              <Button variant="outline" size="sm" className="w-full text-xs">
                <BarChart3 className="w-3 h-3 mr-1" />Quality report
              </Button>
            </Link>
            <Link href={`/projects/${id}/export`}>
              <Button size="sm" className="w-full text-xs">Export document</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
