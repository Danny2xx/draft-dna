"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, BarChart3, Loader2, AlertCircle, TrendingUp } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/toast";
import { projectsApi, reportsApi } from "@/lib/api";
import { getScoreColor } from "@/lib/utils";
import type { Project, QualityReport } from "@/types";

export default function QualityPage() {
  const { id } = useParams();
  const { toast } = useToast();
  const [project, setProject] = useState<Project | null>(null);
  const [report, setReport] = useState<QualityReport | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    projectsApi.get(Number(id)).then(setProject).catch(() => {});
    reportsApi.get(Number(id)).then(r => {
      if (r.quality_report) setReport(r.quality_report);
    }).catch(() => {});
  }, [id]);

  const handleRun = async () => {
    setLoading(true);
    try {
      const result = await reportsApi.runQuality(Number(id));
      setReport(result);
      toast("Quality report complete");
    } catch (e: any) {
      toast(e?.response?.data?.detail || "Failed to run quality check", "error");
    } finally {
      setLoading(false);
    }
  };

  const scores = report ? [
    { label: "Writing Style Match", value: report.writing_style_match },
    { label: "Citation Quality", value: report.citation_quality },
    { label: "Rubric Alignment", value: report.rubric_alignment },
    { label: "Structure", value: report.structure_score },
    { label: "Clarity", value: report.clarity_score },
  ] : [];

  if (!project) return <div className="p-6"><div className="h-64 bg-slate-100 rounded-xl animate-pulse" /></div>;

  return (
    <div>
      <TopBar title="Quality Report" subtitle={project.title} />
      <div className="p-6 max-w-3xl mx-auto space-y-6 animate-fade-in">
        <Link href={`/projects/${id}`} className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
          <ChevronLeft className="w-4 h-4" /> Back to project
        </Link>

        <div className="bg-white rounded-xl border shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold">Quality Report</h2>
              <p className="text-sm text-slate-500 mt-1">Run after generating draft sections to get scores</p>
            </div>
            <Button onClick={handleRun} disabled={loading}>
              {loading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Running...</> : <><BarChart3 className="w-4 h-4 mr-2" />{report ? "Rerun report" : "Run quality check"}</>}
            </Button>
          </div>

          {!report ? (
            <div className="text-center py-12 text-slate-400">
              <BarChart3 className="w-12 h-12 mx-auto mb-3 text-slate-200" />
              <p className="text-sm">Generate your draft sections first, then run the quality check</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-5 gap-3">
                {scores.map(({ label, value }) => value !== undefined && value !== null && (
                  <div key={label} className="text-center p-3 rounded-xl border bg-slate-50">
                    <div className={`text-2xl font-black ${getScoreColor(value || 0)}`}>{Math.round(value || 0)}%</div>
                    <div className="text-xs text-slate-500 mt-1 leading-tight">{label}</div>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                {scores.map(({ label, value }) => value !== undefined && value !== null && (
                  <div key={label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-600">{label}</span>
                      <span className={`font-semibold ${getScoreColor(value || 0)}`}>{Math.round(value || 0)}%</span>
                    </div>
                    <Progress value={value || 0} />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                {[
                  { label: "Critical analysis", value: report.critical_analysis || "N/A" },
                  { label: "Unsupported claims", value: report.unsupported_claims_count ?? 0 },
                  { label: "References used", value: report.references_used ?? 0 },
                ].map(({ label, value }) => (
                  <div key={label} className="text-center">
                    <p className="text-xs text-slate-400">{label}</p>
                    <p className={`text-xl font-bold mt-1 ${label === "Unsupported claims" && Number(value) > 0 ? "text-amber-600" : "text-slate-800"}`}>{value}</p>
                  </div>
                ))}
              </div>

              {report.recommendations && report.recommendations.length > 0 && (
                <div className="bg-purple-50 border border-purple-100 rounded-xl p-4">
                  <h4 className="font-semibold text-purple-800 mb-3 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />Recommended actions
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

              {(report.generic_phrases_count ?? 0) > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  <span className="text-sm text-amber-700">{report.generic_phrases_count} generic AI-like phrases detected — review and personalise these</span>
                </div>
              )}

              <p className="text-xs text-slate-400 border-t pt-3">
                This report is advisory. Always review your own draft before submission. DraftDNA does not guarantee academic grades.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
