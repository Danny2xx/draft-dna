"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, BookOpen, Upload, Loader2, CheckCircle2, FileText, Trash2 } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { projectsApi, uploadsApi, citationsApi } from "@/lib/api";
import type { Project, Source } from "@/types";

export default function SourcesPage() {
  const { id } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ title: "", author: "", year: "", publisher: "", journal: "" });
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    Promise.all([
      projectsApi.get(Number(id)),
      citationsApi.getSources(Number(id)).catch(() => []),
    ]).then(([p, s]) => {
      setProject(p);
      setSources(s);
      setLoading(false);
    });
  }, [id]);

  const handleUpload = async () => {
    if (!file || !form.title) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    await uploadsApi.uploadSource(Number(id), fd);
    const updated = await citationsApi.getSources(Number(id));
    setSources(updated);
    setFile(null);
    setForm({ title: "", author: "", year: "", publisher: "", journal: "" });
    setUploading(false);
  };

  if (loading || !project) return <div className="p-6"><div className="h-64 bg-slate-100 rounded-xl animate-pulse" /></div>;

  return (
    <div>
      <TopBar title="Source Library" subtitle={project.title} />
      <div className="p-6 space-y-6 animate-fade-in">
        <Link href={`/projects/${id}`} className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
          <ChevronLeft className="w-4 h-4" /> Back to project
        </Link>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Upload form */}
          <div className="bg-white rounded-xl border shadow-sm p-6">
            <h3 className="font-semibold mb-4">Upload a source</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Title *</label>
                <Input placeholder="Source title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Author</label>
                  <Input placeholder="e.g. Smith, J." value={form.author} onChange={e => setForm(f => ({ ...f, author: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Year</label>
                  <Input placeholder="2024" value={form.year} onChange={e => setForm(f => ({ ...f, year: e.target.value }))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Publisher</label>
                  <Input placeholder="Publisher" value={form.publisher} onChange={e => setForm(f => ({ ...f, publisher: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Journal</label>
                  <Input placeholder="Journal name" value={form.journal} onChange={e => setForm(f => ({ ...f, journal: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">File *</label>
                <div className="border-2 border-dashed rounded-lg p-4 text-center hover:border-purple-300 transition-colors">
                  <label className="cursor-pointer">
                    <input type="file" className="hidden" accept=".pdf,.docx,.txt" onChange={e => setFile(e.target.files?.[0] || null)} />
                    {file ? (
                      <div className="text-green-600 text-sm">
                        <CheckCircle2 className="w-5 h-5 mx-auto mb-1" />
                        {file.name}
                      </div>
                    ) : (
                      <div className="text-slate-400 text-sm">
                        <Upload className="w-5 h-5 mx-auto mb-1" />
                        Click to select file (PDF, DOCX, TXT)
                      </div>
                    )}
                  </label>
                </div>
              </div>
              <Button className="w-full" onClick={handleUpload} disabled={uploading || !file || !form.title}>
                {uploading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Processing...</> : <><Upload className="w-4 h-4 mr-2" />Upload & index source</>}
              </Button>
            </div>
          </div>

          {/* Source list */}
          <div className="bg-white rounded-xl border shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Indexed sources ({sources.length})</h3>
              {sources.length > 0 && (
                <Link href={`/projects/${id}/citations`}>
                  <Button size="sm" variant="outline">Generate references</Button>
                </Link>
              )}
            </div>
            {sources.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <BookOpen className="w-10 h-10 mx-auto mb-3 text-slate-200" />
                <p className="text-sm">No sources yet</p>
                <p className="text-xs mt-1">Upload sources to enable evidence-based drafting</p>
              </div>
            ) : (
              <div className="space-y-3">
                {sources.map((s: any) => (
                  <div key={s.id} className="flex items-start gap-3 p-3 rounded-lg border hover:border-slate-300 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-slate-800 truncate">{s.title}</p>
                      {s.author && <p className="text-xs text-slate-500">{s.author}{s.year ? `, ${s.year}` : ""}</p>}
                      <p className="text-xs text-slate-400 capitalize">{s.source_type}</p>
                    </div>
                    {s.approved_for_citation && <Badge variant="success" className="text-xs flex-shrink-0">Approved</Badge>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
