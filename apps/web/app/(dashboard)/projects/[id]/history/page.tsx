"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Clock, FileText, List, BarChart3, Edit3 } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { api } from "@/lib/api";

const typeIcon: Record<string, any> = {
  outline: List,
  section_draft: FileText,
  user_edit: Edit3,
  quality_report: BarChart3,
};

const typeLabel: Record<string, string> = {
  outline: "Outline generated",
  section_draft: "Section drafted",
  user_edit: "Section edited",
  quality_report: "Quality report run",
};

export default function VersionHistoryPage() {
  const { id } = useParams();
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [projectTitle, setProjectTitle] = useState("");

  useEffect(() => {
    Promise.all([
      api.get(`/api/projects/${id}`).then(r => r.data),
      api.get(`/api/projects/${id}/history`).then(r => r.data).catch(() => []),
    ]).then(([p, h]) => {
      setProjectTitle(p.title);
      setHistory(Array.isArray(h) ? h : []);
    }).finally(() => setLoading(false));
  }, [id]);

  return (
    <div>
      <TopBar title="Version History" subtitle={projectTitle} />
      <div className="p-6 max-w-3xl mx-auto space-y-6 animate-fade-in">
        <Link href={`/projects/${id}`} className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
          <ChevronLeft className="w-4 h-4" /> Back to project
        </Link>

        <div className="bg-white rounded-xl border shadow-sm p-6">
          <h2 className="text-lg font-semibold mb-1">Version History</h2>
          <p className="text-sm text-slate-500 mb-6">A record of all changes made to this project, supporting academic integrity.</p>

          {loading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => <div key={i} className="h-16 bg-slate-100 rounded-lg animate-pulse" />)}
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <Clock className="w-10 h-10 mx-auto mb-3 text-slate-200" />
              <p className="text-sm">No history yet</p>
              <p className="text-xs mt-1">History is recorded as you generate outlines, draft sections, and run reports</p>
            </div>
          ) : (
            <div className="relative">
              <div className="absolute left-5 top-0 bottom-0 w-px bg-slate-100" />
              <div className="space-y-4">
                {history.map((h: any) => {
                  const Icon = typeIcon[h.version_type] || Clock;
                  return (
                    <div key={h.id} className="flex items-start gap-4 relative">
                      <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0 z-10">
                        <Icon className="w-4 h-4 text-purple-600" />
                      </div>
                      <div className="flex-1 bg-slate-50 rounded-lg p-3 border">
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-sm text-slate-800">
                            {typeLabel[h.version_type] || h.version_type}
                          </p>
                          <p className="text-xs text-slate-400">
                            {new Date(h.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                        {h.version_label && <p className="text-xs text-slate-500 mt-0.5">{h.version_label}</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
