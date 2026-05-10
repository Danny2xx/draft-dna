"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { projectsApi } from "@/lib/api";
import { DOCUMENT_TYPES, REFERENCING_STYLES } from "@/lib/utils";
import { Loader2, ArrowRight, ChevronLeft } from "lucide-react";
import Link from "next/link";

const MODES = [
  { label: "Academic", value: "academic", desc: "Essays, reports, dissertations" },
  { label: "Professional", value: "professional", desc: "Business reports, proposals" },
  { label: "Creator", value: "creator", desc: "Blog posts, articles, LinkedIn" },
];

export default function NewProjectPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    document_type: "",
    mode: "academic",
    word_count_target: 2000,
    referencing_style: "Harvard",
    topic: "",
    main_argument: "",
    user_notes: "",
    target_audience: "",
    tone_preference: "",
  });

  const set = (key: string, val: any) => setForm(f => ({ ...f, [key]: val }));

  const handleCreate = async () => {
    setLoading(true);
    setError("");
    try {
      const project = await projectsApi.create(form);
      router.push(`/projects/${project.id}`);
    } catch (e: any) {
      setError(e.response?.data?.detail || "Failed to create project");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <TopBar breadcrumbs={[{ label: "My Projects", href: "/projects" }, { label: "New Project" }]} />
      <div className="p-6 max-w-2xl mx-auto animate-fade-up">
        {/* Step progress */}
        <div className="card-elevated p-5 mb-5">
          <div className="flex items-center">
            {["Project basics", "Topic & notes", "Audience & tone"].map((s, i) => (
              <div key={s} className="flex items-center flex-1 last:flex-none">
                <div className="flex items-center gap-2.5 flex-shrink-0">
                  <div className={`step-dot ${step > i + 1 ? "done" : step === i + 1 ? "active" : "pending"}`}>
                    {step > i + 1 ? "✓" : i + 1}
                  </div>
                  <div>
                    <p className={`text-xs font-semibold ${step === i + 1 ? "text-slate-800" : step > i + 1 ? "text-emerald-600" : "text-slate-400"}`}>{s}</p>
                    <p className="text-[10px] text-slate-400">{["Choose type & settings", "Your ideas & argument", "Style & audience"][i]}</p>
                  </div>
                </div>
                {i < 2 && (
                  <div className="flex-1 mx-4">
                    <div className="progress-track">
                      <div className={`progress-fill ${step > i + 1 ? "" : "opacity-0"}`} style={{ width: "100%" }} />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="card-elevated p-6">
          {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-4">{error}</div>}

          {/* Step 1: Basics */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold mb-1">Project basics</h2>
                <p className="text-sm text-slate-500">What are you writing?</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Project title *</label>
                <Input placeholder="e.g. Explainable AI in Finance Report" value={form.title} onChange={e => set("title", e.target.value)} />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Mode *</label>
                <div className="grid grid-cols-3 gap-3">
                  {MODES.map(({ label, value, desc }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => set("mode", value)}
                      className={`p-3 rounded-lg border text-left transition-all ${form.mode === value ? "border-purple-500 bg-purple-50" : "border-slate-200 hover:border-slate-300"}`}
                    >
                      <p className="font-medium text-sm text-slate-800">{label}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Document type *</label>
                <Select value={form.document_type} onValueChange={v => set("document_type", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select document type" />
                  </SelectTrigger>
                  <SelectContent>
                    {DOCUMENT_TYPES.filter(d => d.mode === form.mode).map(({ label, value }) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Word count target</label>
                  <Input type="number" min={100} max={50000} step={100} value={form.word_count_target} onChange={e => set("word_count_target", parseInt(e.target.value))} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Referencing style</label>
                  <Select value={form.referencing_style} onValueChange={v => set("referencing_style", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {REFERENCING_STYLES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Content */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold mb-1">Topic & argument</h2>
                <p className="text-sm text-slate-500">Your ideas drive the draft. The more detail you add, the better.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Main topic *</label>
                <Input placeholder="e.g. Explainable AI in finance" value={form.topic} onChange={e => set("topic", e.target.value)} />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Your main argument</label>
                <Textarea
                  placeholder="e.g. XAI improves transparency and accountability, but many tools are still too technical for non-expert users."
                  value={form.main_argument}
                  onChange={e => set("main_argument", e.target.value)}
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Your notes & key points</label>
                <Textarea
                  placeholder="Key points, examples, perspectives you want to include, things you're unsure about..."
                  value={form.user_notes}
                  onChange={e => set("user_notes", e.target.value)}
                  rows={4}
                />
              </div>
            </div>
          )}

          {/* Step 3: Style */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold mb-1">Audience & tone</h2>
                <p className="text-sm text-slate-500">Help the AI understand who you're writing for.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Target audience</label>
                <Input placeholder="e.g. Undergraduate students, business professionals, general public" value={form.target_audience} onChange={e => set("target_audience", e.target.value)} />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Tone preference</label>
                <Select value={form.tone_preference} onValueChange={v => set("tone_preference", v)}>
                  <SelectTrigger><SelectValue placeholder="Select tone" /></SelectTrigger>
                  <SelectContent>
                    {["Academic and formal", "Semi-formal and clear", "Professional and direct", "Reflective and personal", "Critical and analytical", "Conversational"].map(t => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="bg-slate-50 rounded-lg p-4 border">
                <h4 className="text-sm font-medium text-slate-700 mb-2">Project summary</h4>
                <div className="space-y-1 text-xs text-slate-500">
                  <div><span className="font-medium text-slate-700">Title:</span> {form.title}</div>
                  <div><span className="font-medium text-slate-700">Type:</span> {form.document_type.replace(/_/g, " ")}</div>
                  <div><span className="font-medium text-slate-700">Mode:</span> {form.mode}</div>
                  <div><span className="font-medium text-slate-700">Words:</span> {form.word_count_target.toLocaleString()}</div>
                  <div><span className="font-medium text-slate-700">Style:</span> {form.referencing_style}</div>
                  {form.topic && <div><span className="font-medium text-slate-700">Topic:</span> {form.topic}</div>}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6">
          <Button variant="outline" onClick={() => step > 1 ? setStep(s => s - 1) : router.push("/projects")} disabled={loading}>
            <ChevronLeft className="w-4 h-4 mr-1" />
            {step === 1 ? "Cancel" : "Back"}
          </Button>
          {step < 3 ? (
            <Button onClick={() => setStep(s => s + 1)} disabled={step === 1 && (!form.title || !form.document_type)}>
              Continue
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button onClick={handleCreate} disabled={loading}>
              {loading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Creating...</> : <>Create project <ArrowRight className="w-4 h-4 ml-2" /></>}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
