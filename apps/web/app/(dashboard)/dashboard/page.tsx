"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus, FolderOpen, Sparkles, ArrowRight, FileText,
  BarChart3, Clock, BookOpen, AlertCircle, CheckCircle2
} from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { projectsApi, styleApi } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { getUser } from "@/lib/auth";
import type { Project, WritingStyleProfile } from "@/types";

const statusConfig: Record<string, { label: string; cls: string }> = {
  draft:       { label: "Draft",       cls: "badge-slate" },
  in_progress: { label: "In Progress", cls: "badge-amber" },
  complete:    { label: "Complete",    cls: "badge-green" },
};

function ScoreRing({ value, size = 56 }: { value: number; size?: number }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * (value / 100);
  const color = value >= 80 ? "#10b981" : value >= 65 ? "#f59e0b" : "#ef4444";
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#f1f5f9" strokeWidth={5} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={5}
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        style={{ transition: "stroke-dasharray 0.6s ease" }} />
    </svg>
  );
}

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [styleProfile, setStyleProfile] = useState<WritingStyleProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const user = getUser();

  useEffect(() => {
    Promise.all([
      projectsApi.list().catch(() => []),
      styleApi.getProfile().catch(() => null),
    ]).then(([p, s]) => {
      setProjects(Array.isArray(p) ? p : []);
      setStyleProfile(s);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const recent = projects.slice(0, 5);
  const inProgress = projects.filter(p => p.status === "in_progress").length;
  const complete = projects.filter(p => p.status === "complete").length;

  const stats = [
    { label: "Total projects", value: projects.length, icon: FolderOpen, color: "#7c3aed", bg: "#f5f3ff" },
    { label: "In progress",    value: inProgress,       icon: Clock,       color: "#f59e0b", bg: "#fffbeb" },
    { label: "Completed",      value: complete,          icon: CheckCircle2,color: "#10b981", bg: "#ecfdf5" },
    { label: "Style profile",  value: styleProfile ? "Active" : "Not set", icon: Sparkles, color: styleProfile ? "#10b981" : "#94a3b8", bg: styleProfile ? "#ecfdf5" : "#f8fafc" },
  ];

  return (
    <div className="min-h-screen" style={{ background: "var(--background)" }}>
      <TopBar breadcrumbs={[{ label: "Dashboard" }]} />

      <div className="p-6 max-w-7xl mx-auto space-y-6 animate-fade-up">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-800" suppressHydrationWarning>
              Good to see you, {user?.name?.split(" ")[0] || "there"}
            </h2>
            <p className="text-slate-500 mt-1 text-sm">Here's what's happening with your projects today.</p>
          </div>
          <Link href="/projects/new">
            <Button size="lg" className="gap-2 shadow-sm">
              <Plus className="w-4 h-4" />
              New project
            </Button>
          </Link>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="stat-card card-hover">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">{label}</p>
                  <p className="text-2xl font-black text-slate-800 mt-1.5">{value}</p>
                </div>
                <div className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0"
                  style={{ background: bg }}>
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Main content */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Recent projects */}
          <div className="lg:col-span-2">
            <div className="card-elevated p-0 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-50">
                <h3 className="font-semibold text-slate-800 text-sm">Recent Projects</h3>
                <Link href="/projects" className="text-xs text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1">
                  View all <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              {loading ? (
                <div className="p-5 space-y-3">
                  {[1,2,3].map(i => <div key={i} className="skeleton h-14" />)}
                </div>
              ) : recent.length === 0 ? (
                <div className="py-16 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-3">
                    <FolderOpen className="w-7 h-7 text-slate-300" />
                  </div>
                  <p className="font-medium text-slate-500 text-sm">No projects yet</p>
                  <p className="text-xs text-slate-400 mt-1 mb-4">Start your first writing project</p>
                  <Link href="/projects/new">
                    <Button size="sm"><Plus className="w-3.5 h-3.5 mr-1.5" />Create project</Button>
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-slate-50">
                  {recent.map(p => {
                    const cfg = statusConfig[p.status] || statusConfig.draft;
                    return (
                      <Link key={p.id} href={`/projects/${p.id}`}>
                        <div className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50/70 transition-colors cursor-pointer group">
                          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                            style={{ background: "#f5f3ff" }}>
                            <FileText className="w-4 h-4" style={{ color: "#7c3aed" }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-slate-800 text-sm truncate group-hover:text-purple-700 transition-colors">{p.title}</p>
                            <p className="text-xs text-slate-400 mt-0.5 capitalize">
                              {p.document_type.replace(/_/g, " ")} · {p.word_count_target.toLocaleString()} words · {p.referencing_style}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 flex-shrink-0">
                            <span className={cfg.cls}>{cfg.label}</span>
                            <p className="text-xs text-slate-400 hidden sm:block">{formatDate(p.created_at)}</p>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-purple-500 transition-colors" />
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-4">
            {/* Writing Style card */}
            <div className="card-elevated p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{ background: "#f5f3ff" }}>
                  <Sparkles className="w-3.5 h-3.5" style={{ color: "#7c3aed" }} />
                </div>
                <h3 className="font-semibold text-slate-800 text-sm">Writing Style Profile</h3>
              </div>

              {styleProfile ? (
                <div className="space-y-2.5">
                  {[
                    { label: "Tone", value: styleProfile.tone },
                    { label: "Vocabulary", value: styleProfile.vocabulary_level },
                    { label: "Formality", value: styleProfile.formality_level },
                  ].filter(r => r.value).map(({ label, value }) => (
                    <div key={label} className="flex items-center justify-between">
                      <span className="text-xs text-slate-400">{label}</span>
                      <span className="text-xs font-medium text-slate-700 max-w-[60%] text-right truncate">{value}</span>
                    </div>
                  ))}
                  {styleProfile.strengths && (
                    <div className="mt-3 pt-3 border-t border-slate-50">
                      <p className="text-xs font-medium text-emerald-600 mb-1">Strength</p>
                      <p className="text-xs text-slate-500 line-clamp-2">{styleProfile.strengths}</p>
                    </div>
                  )}
                  <Link href="/style">
                    <Button variant="outline" size="sm" className="w-full mt-1">View full profile</Button>
                  </Link>
                </div>
              ) : (
                <div className="text-center py-3">
                  <AlertCircle className="w-8 h-8 text-amber-400 mx-auto mb-2" />
                  <p className="text-xs text-slate-500 mb-3">Upload writing samples to generate your personal style profile</p>
                  <Link href="/style">
                    <Button size="sm" className="w-full">Set up profile</Button>
                  </Link>
                </div>
              )}
            </div>

            {/* Quick actions */}
            <div className="card-elevated p-5">
              <h3 className="font-semibold text-slate-800 text-sm mb-3">Quick actions</h3>
              <div className="space-y-1">
                {[
                  { label: "New project", href: "/projects/new", icon: Plus, desc: "Start writing" },
                  { label: "Upload writing samples", href: "/style", icon: Sparkles, desc: "Build your style" },
                  { label: "Source library", href: "/sources", icon: BookOpen, desc: "Manage sources" },
                ].map(({ label, href, icon: Icon, desc }) => (
                  <Link key={href} href={href}>
                    <div className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer group">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-purple-100 transition-colors"
                        style={{ background: "#f5f3ff" }}>
                        <Icon className="w-3.5 h-3.5" style={{ color: "#7c3aed" }} />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-700 group-hover:text-purple-700 transition-colors">{label}</p>
                        <p className="text-[11px] text-slate-400">{desc}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Tip card */}
            <div className="rounded-2xl p-4 text-white" style={{ background: "linear-gradient(135deg, #7c3aed 0%, #4c1d95 100%)" }}>
              <p className="text-xs font-semibold text-purple-100 mb-1">Pro tip</p>
              <p className="text-xs text-purple-200 leading-relaxed">Upload 3–5 of your previous essays to get the most accurate writing style profile.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
