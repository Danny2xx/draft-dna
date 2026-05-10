"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Search, Loader2, CheckCircle2, AlertCircle, BookOpen, List } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { projectsApi, citationsApi } from "@/lib/api";
import { getConfidenceBadge } from "@/lib/utils";
import type { Project } from "@/types";

export default function CitationsPage() {
  const { id } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [claimQuery, setClaimQuery] = useState("");
  const [findResult, setFindResult] = useState<any>(null);
  const [findLoading, setFindLoading] = useState(false);
  const [checkResult, setCheckResult] = useState<any>(null);
  const [checkLoading, setCheckLoading] = useState(false);
  const [references, setReferences] = useState<any>(null);
  const [refLoading, setRefLoading] = useState(false);

  useEffect(() => {
    projectsApi.get(Number(id)).then(setProject);
  }, [id]);

  const handleFindCitation = async () => {
    setFindLoading(true);
    const result = await citationsApi.find(Number(id), { claim: claimQuery });
    setFindResult(result);
    setFindLoading(false);
  };

  const handleCheckCitations = async () => {
    setCheckLoading(true);
    const result = await citationsApi.check(Number(id), {});
    setCheckResult(result);
    setCheckLoading(false);
  };

  const handleGenerateReferences = async () => {
    setRefLoading(true);
    const result = await citationsApi.generateReferences(Number(id));
    setReferences(result);
    setRefLoading(false);
  };

  if (!project) return <div className="p-6"><div className="h-64 bg-slate-100 rounded-xl animate-pulse" /></div>;

  return (
    <div>
      <TopBar title="Citations & References" subtitle={project.title} />
      <div className="p-6 space-y-6 animate-fade-in">
        <Link href={`/projects/${id}`} className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
          <ChevronLeft className="w-4 h-4" /> Back to project
        </Link>

        <Tabs defaultValue="find">
          <TabsList>
            <TabsTrigger value="find">Find citation</TabsTrigger>
            <TabsTrigger value="check">Check citations</TabsTrigger>
            <TabsTrigger value="references">Reference list</TabsTrigger>
          </TabsList>

          {/* Find citation for claim */}
          <TabsContent value="find" className="mt-4">
            <div className="bg-white rounded-xl border shadow-sm p-6">
              <h3 className="font-semibold mb-2">Find a citation for a claim</h3>
              <p className="text-sm text-slate-500 mb-4">Paste a sentence or claim and we'll find supporting evidence from your uploaded sources.</p>
              <div className="flex gap-3">
                <Input
                  placeholder="e.g. AI is increasingly used in financial decision-making"
                  value={claimQuery}
                  onChange={e => setClaimQuery(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={handleFindCitation} disabled={findLoading || !claimQuery}>
                  {findLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                </Button>
              </div>

              {findResult && (
                <div className={`mt-4 rounded-lg p-4 border ${findResult.found ? "bg-green-50 border-green-200" : "bg-amber-50 border-amber-200"}`}>
                  {findResult.found ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                        <span className="font-medium text-green-700">Source found: {findResult.source_title}</span>
                        <Badge className={`${getConfidenceBadge(findResult.confidence)} ml-auto`}>{findResult.confidence} confidence</Badge>
                      </div>
                      {findResult.suggested_revision && (
                        <div className="mt-2">
                          <p className="text-xs font-medium text-green-600 mb-1">Suggested revision:</p>
                          <p className="text-sm text-slate-700 italic bg-white rounded p-2 border">{findResult.suggested_revision}</p>
                        </div>
                      )}
                      <p className="text-xs text-slate-500">{findResult.reason}</p>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-amber-700">No source found</p>
                        <p className="text-sm text-amber-600 mt-1">{findResult.message}</p>
                        <div className="mt-2 text-xs text-slate-500">Options: upload a relevant source, rewrite the claim, or remove it.</div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Check citations */}
          <TabsContent value="check" className="mt-4">
            <div className="bg-white rounded-xl border shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold">Citation quality check</h3>
                  <p className="text-sm text-slate-500 mt-0.5">Analyse all citations in your draft</p>
                </div>
                <Button onClick={handleCheckCitations} disabled={checkLoading}>
                  {checkLoading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Checking...</> : "Check citations"}
                </Button>
              </div>

              {checkResult && (
                <div className="space-y-4">
                  <div className="grid grid-cols-4 gap-3">
                    {[
                      { label: "Total", value: checkResult.total_citations, color: "bg-slate-100" },
                      { label: "High", value: checkResult.high_confidence, color: "bg-green-100 text-green-700" },
                      { label: "Medium", value: checkResult.medium_confidence, color: "bg-amber-100 text-amber-700" },
                      { label: "Low/Unsupported", value: checkResult.low_confidence + checkResult.unsupported, color: "bg-red-100 text-red-700" },
                    ].map(({ label, value, color }) => (
                      <div key={label} className={`rounded-lg p-3 text-center ${color}`}>
                        <p className="text-2xl font-bold">{value}</p>
                        <p className="text-xs mt-0.5">{label}</p>
                      </div>
                    ))}
                  </div>
                  {checkResult.citations?.map((c: any) => (
                    <div key={c.id} className="flex items-start gap-3 p-3 rounded-lg border">
                      <Badge className={getConfidenceBadge(c.confidence)}>{c.confidence}</Badge>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-slate-700 line-clamp-2">{c.claim}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{c.citation}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Reference list */}
          <TabsContent value="references" className="mt-4">
            <div className="bg-white rounded-xl border shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold">Reference list</h3>
                  <p className="text-sm text-slate-500 mt-0.5">Generated from your cited sources · {project.referencing_style} style</p>
                </div>
                <Button onClick={handleGenerateReferences} disabled={refLoading}>
                  {refLoading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Generating...</> : <><List className="w-4 h-4 mr-2" />Generate references</>}
                </Button>
              </div>

              {references ? (
                <div className="space-y-2">
                  <div className="bg-slate-50 rounded-lg p-4 border">
                    <h4 className="font-semibold mb-3 text-slate-700">References ({references.style})</h4>
                    {references.references?.length === 0 ? (
                      <p className="text-sm text-slate-400">No references found. Generate sections with citations first.</p>
                    ) : (
                      <ol className="space-y-2">
                        {references.references?.map((r: any, i: number) => (
                          <li key={i} className="text-sm text-slate-700 leading-relaxed pl-6 relative">
                            <span className="absolute left-0 text-slate-400 text-xs">[{i + 1}]</span>
                            {r.reference}
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">{references.source_count} source(s) · Always verify references before submission</p>
                </div>
              ) : (
                <div className="text-center py-8 text-slate-400">
                  <BookOpen className="w-10 h-10 mx-auto mb-3 text-slate-200" />
                  <p className="text-sm">Click "Generate references" to build your reference list</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
