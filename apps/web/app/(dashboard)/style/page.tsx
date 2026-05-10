"use client";
import { useEffect, useState } from "react";
import { Sparkles, Upload, Loader2, Plus, CheckCircle2, Wand2, AlertCircle, Edit3, Save } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { styleApi } from "@/lib/api";
import type { WritingStyleProfile } from "@/types";

interface Sample { id: number; title: string; word_count: number; document_type: string; }

export default function StylePage() {
  const [profile, setProfile] = useState<WritingStyleProfile | null>(null);
  const [samples, setSamples] = useState<Sample[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState<any>({});
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  const refresh = async () => {
    try {
      const [p, s] = await Promise.all([
        styleApi.getProfile().catch(() => null),
        styleApi.getSamples().catch(() => []),
      ]);
      setProfile(p);
      setSamples(Array.isArray(s) ? s : []);
    } catch {
      // silently ignore — page shows empty state
    }
  };

  useEffect(() => {
    refresh().catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleUploadSample = async () => {
    if (!uploadFile || !uploadTitle) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", uploadFile);
      fd.append("title", uploadTitle);
      fd.append("document_type", "essay");
      await styleApi.uploadSample(fd);
      await refresh();
      setUploadFile(null);
      setUploadTitle("");
    } catch (e: any) {
      alert(e?.response?.data?.detail || "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleGenerateProfile = async () => {
    setGenerating(true);
    try {
      const p = await styleApi.generateProfile();
      setProfile(p);
    } catch (e: any) {
      alert(e?.response?.data?.detail || "Failed to generate profile. Check the browser console for details.");
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveEdit = async () => {
    const updated = await styleApi.updateProfile(editForm);
    setProfile(updated);
    setEditing(false);
  };

  const startEdit = () => {
    if (profile) setEditForm({
      tone: profile.tone,
      sentence_style: profile.sentence_style,
      vocabulary_level: profile.vocabulary_level,
      formality_level: profile.formality_level,
      paragraph_style: profile.paragraph_style,
      explanation_style: profile.explanation_style,
      argument_style: profile.argument_style,
      strengths: profile.strengths,
      weaknesses: profile.weaknesses,
      preferred_style_notes: profile.preferred_style_notes,
    });
    setEditing(true);
  };

  const profileFields = profile ? [
    { label: "Tone", value: profile.tone },
    { label: "Sentence style", value: profile.sentence_style },
    { label: "Vocabulary level", value: profile.vocabulary_level },
    { label: "Formality", value: profile.formality_level },
    { label: "Paragraph structure", value: profile.paragraph_style },
    { label: "Explanation style", value: profile.explanation_style },
    { label: "Argument style", value: profile.argument_style },
  ] : [];

  if (loading) return (
    <div className="p-6 space-y-4">
      <div className="skeleton h-8 w-48" />
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="skeleton h-96" />
        <div className="skeleton h-96" />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen" style={{ background: "var(--background)" }}>
      <TopBar breadcrumbs={[{ label: "Writing Style Profile" }]} />
      <div className="p-6 max-w-7xl mx-auto animate-fade-up">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-800">Writing Style Profile</h2>
          <p className="text-sm text-slate-500 mt-0.5">Upload your previous writing so DraftDNA can learn how you write.</p>
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Upload samples */}
          <div className="card-elevated p-6">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "#f5f3ff" }}>
                <Upload className="w-4 h-4" style={{ color: "#7c3aed" }} />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 text-sm">Writing samples</h3>
                <p className="text-xs text-slate-400">Upload 3–5 samples for the best profile</p>
              </div>
            </div>

            {samples.length > 0 && (
              <div className="space-y-2 mb-4">
                {samples.map(s => (
                  <div key={s.id} className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{s.title}</p>
                      <p className="text-xs text-slate-400">{s.word_count.toLocaleString()} words · {s.document_type}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Sample title</label>
                <Input placeholder="e.g. Essay on Climate Change" value={uploadTitle} onChange={e => setUploadTitle(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">File</label>
                <div className="border-2 border-dashed border-slate-200 rounded-lg p-4 text-center hover:border-purple-300 transition-colors">
                  <label className="cursor-pointer">
                    <input type="file" className="hidden" accept=".pdf,.docx,.txt" onChange={e => setUploadFile(e.target.files?.[0] || null)} />
                    {uploadFile ? (
                      <div className="text-green-600 text-sm"><CheckCircle2 className="w-4 h-4 mx-auto mb-1" />{uploadFile.name}</div>
                    ) : (
                      <div className="text-slate-400 text-sm"><Upload className="w-5 h-5 mx-auto mb-1" />Click to select (PDF, DOCX, TXT)</div>
                    )}
                  </label>
                </div>
              </div>
              <Button className="w-full" onClick={handleUploadSample} disabled={uploading || !uploadFile || !uploadTitle}>
                {uploading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Uploading...</> : <><Plus className="w-4 h-4 mr-2" />Add writing sample</>}
              </Button>
            </div>

            {samples.length > 0 && (
              <div className="mt-4 pt-4 border-t">
                <Button
                  variant={profile ? "outline" : "default"}
                  className="w-full"
                  onClick={handleGenerateProfile}
                  disabled={generating || samples.length === 0}
                >
                  {generating ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Analysing your writing...</> : <><Wand2 className="w-4 h-4 mr-2" />{profile ? "Rebuild profile" : "Generate style profile"}</>}
                </Button>
                {samples.length < 2 && (
                  <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Upload at least 2 samples for a strong profile
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Style profile */}
          <div className="bg-white rounded-xl border shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Your writing style profile</h3>
              {profile && !editing && (
                <Button variant="outline" size="sm" onClick={startEdit}>
                  <Edit3 className="w-3.5 h-3.5 mr-1" />Edit
                </Button>
              )}
              {editing && (
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleSaveEdit}><Save className="w-3.5 h-3.5 mr-1" />Save</Button>
                  <Button variant="outline" size="sm" onClick={() => setEditing(false)}>Cancel</Button>
                </div>
              )}
            </div>

            {!profile ? (
              <div className="text-center py-8 text-slate-400">
                <Sparkles className="w-12 h-12 mx-auto mb-3 text-slate-200" />
                <p className="text-sm">No style profile yet</p>
                <p className="text-xs mt-1">Upload writing samples and generate your profile</p>
              </div>
            ) : editing ? (
              <div className="space-y-3">
                {Object.entries(editForm).slice(0, 7).map(([key, val]) => (
                  <div key={key}>
                    <label className="block text-xs font-medium text-slate-500 mb-1 capitalize">{key.replace(/_/g, " ")}</label>
                    <Input value={String(val || "")} onChange={e => setEditForm((f: any) => ({ ...f, [key]: e.target.value }))} />
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Preferred style notes</label>
                  <Textarea value={editForm.preferred_style_notes || ""} onChange={e => setEditForm((f: any) => ({ ...f, preferred_style_notes: e.target.value }))} rows={3} />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  {profileFields.map(({ label, value }) => value && (
                    <div key={label} className="flex gap-3">
                      <span className="text-xs text-slate-400 w-32 flex-shrink-0 pt-0.5">{label}</span>
                      <span className="text-sm text-slate-700">{value}</span>
                    </div>
                  ))}
                </div>

                {profile.strengths && (
                  <div className="pt-3 border-t">
                    <p className="text-xs font-medium text-green-600 mb-1">Strengths</p>
                    <p className="text-sm text-slate-600">{profile.strengths}</p>
                  </div>
                )}
                {profile.weaknesses && (
                  <div>
                    <p className="text-xs font-medium text-amber-600 mb-1">Areas to develop</p>
                    <p className="text-sm text-slate-600">{profile.weaknesses}</p>
                  </div>
                )}
                {profile.banned_phrases && profile.banned_phrases.length > 0 && (
                  <div className="pt-3 border-t">
                    <p className="text-xs font-medium text-red-500 mb-2">Phrases to avoid</p>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.banned_phrases.map((p, i) => (
                        <Badge key={i} variant="danger" className="text-xs">{p}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                {profile.sample_paragraph && (
                  <div className="pt-3 border-t">
                    <p className="text-xs font-medium text-slate-500 mb-2">Sample in your style</p>
                    <p className="text-xs text-slate-600 italic bg-slate-50 rounded-lg p-3 leading-relaxed">{profile.sample_paragraph}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

