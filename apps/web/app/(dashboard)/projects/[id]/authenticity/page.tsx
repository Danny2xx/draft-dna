"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Shield, Loader2, AlertCircle, TrendingUp, Info } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { projectsApi, reportsApi } from "@/lib/api";
import { getScoreColor } from "@/lib/utils";
import type { Project, AuthenticityReport } from "@/types";

export default function AuthenticityPage() {
  const { id } = useParams();
  const { toast } = useToast();
  const [project, setProject] = useState<Project | null>(null);
  const [report, setReport] = useState<AuthenticityReport | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    projectsApi.get(Number(id)).then(setProject).catch(() => {});
    reportsApi.get(Number(id)).then(r => {
      if (r.authenticity_report) setReport(r.authenticity_report);
    }).catch(() => {});
  }, [id]);

  const handleRun = async () => {
    setLoading(true);
    try {
      const result = await reportsApi.runAuthenticity(Number(id));
      setReport(result);
      toast("Authenticity report complete");
    } catch (e: any) {
      toast(e?.response?.data?.detail || "Failed to run authenticity report", "error");
    } finally {
      setLoading(false);
    }
  };

  const levelColor = (level: string) => {
    if (level === "High" || level === "Strong") return "text-green-600";
    if (level === "Medium") return "text-amber-600";
    return "text-red-600";
  };

  if (!project) return <div className="p-6"><div className="h-64 bg-slate-100 rounded-xl animate-pulse" /></div>;

  return (
    <div>
      <TopBar title="Authenticity Report" subtitle={project.title} />
      <div className="p-6 max-w-3xl mx-auto space-y-6 animate-fade-in">
        <Link href={`/projects/${id}`} className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
          <ChevronLeft className="w-4 h-4" /> Back to project
        </Link>

        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-800">Responsible writing check</p>
            <p className="text-xs text-blue-600 mt-0.5">
              This report helps you make your draft more genuinely yours — not to bypass AI detection.
              It checks personal input, original argument strength, citation gaps, and writing style consistency.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl border shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold">Authenticity Report</h2>
              <p className="text-sm text-slate-500 mt-1">How much of this draft genuinely reflects your voice and ideas?</p>
            </div>
            <Button onClick={handleRun} disabled={loading}>
              {loading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Running...</> : <><Shield className="w-4 h-4 mr-2" />{report ? "Rerun" : "Run report"}</>}
            </Button>
          </div>

          {!report ? (
            <div className="text-center py-12 text-slate-400">
              <Shield className="w-12 h-12 mx-auto mb-3 text-slate-200" />
              <p className="text-sm">Generate your draft sections first, then run the authenticity report</p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Writing Style Match", value: `${Math.round(report.style_match_score || 0)}%`, isScore: true, score: report.style_match_score || 0 },
                  { label: "User Input Level", value: report.user_input_level || "N/A", isScore: false },
                  { label: "Personal Argument Strength", value: report.personal_argument_strength || "N/A", isScore: false },
                  { label: "Generic AI Phrases", value: `${report.generic_phrases_count || 0} found`, isScore: false, warning: (report.generic_phrases_count || 0) > 3 },
                  { label: "Citation Gaps", value: report.citation_gaps || 0, isScore: false, warning: (report.citation_gaps || 0) > 2 },
                  { label: "Unsupported Claims", value: report.unsupported_claims || 0, isScore: false, warning: (report.unsupported_claims || 0) > 0 },
                ].map(({ label, value, isScore, score, warning }: any) => (
                  <div key={label} className={`p-4 rounded-xl border ${warning ? "border-amber-200 bg-amber-50" : "border-slate-100 bg-slate-50"}`}>
                    <p className="text-xs text-slate-400 mb-1">{label}</p>
                    <p className={`text-xl font-bold ${isScore ? getScoreColor(score) : warning ? "text-amber-700" : levelColor(String(value))}`}>{value}</p>
                  </div>
                ))}
              </div>

              {report.style_match_score !== undefined && (
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-600">Writing style match</span>
                    <span className={`font-semibold ${getScoreColor(report.style_match_score || 0)}`}>{Math.round(report.style_match_score || 0)}%</span>
                  </div>
                  <Progress value={report.style_match_score || 0} />
                </div>
              )}

              {report.generic_phrases && report.generic_phrases.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <h4 className="font-semibold text-amber-800 mb-2 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />Generic phrases to replace
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {report.generic_phrases.map((p: string, i: number) => (
                      <span key={i} className="bg-amber-100 text-amber-700 text-xs px-2 py-1 rounded-full italic">"{p}"</span>
                    ))}
                  </div>
                </div>
              )}

              {report.recommendations && report.recommendations.length > 0 && (
                <div className="bg-purple-50 border border-purple-100 rounded-xl p-4">
                  <h4 className="font-semibold text-purple-800 mb-3 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />Actions to strengthen authenticity
                  </h4>
                  <ul className="space-y-2">
                    {report.recommendations.map((r: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-purple-700">
                        <span className="w-5 h-5 rounded-full bg-purple-200 text-xs flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="text-xs text-slate-400 border-t pt-3">
                This report is a writing quality tool, not an AI detection bypass. DraftDNA does not claim to pass AI detectors, Turnitin, or similar services.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
