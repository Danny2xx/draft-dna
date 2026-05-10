"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, FolderOpen, FileText, Trash2, Search, Calendar, BookOpen } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { projectsApi } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { Project } from "@/types";

const statusCls: Record<string, string> = {
  draft: "badge-slate",
  in_progress: "badge-amber",
  complete: "badge-green",
};
const statusLabel: Record<string, string> = {
  draft: "Draft",
  in_progress: "In Progress",
  complete: "Complete",
};


export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState<number | null>(null);

  useEffect(() => {
    projectsApi.list().then(p => setProjects(Array.isArray(p) ? p : [])).finally(() => setLoading(false));
  }, []);

  const filtered = projects.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.document_type.toLowerCase().includes(search.toLowerCase()) ||
    (p.topic || "").toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    if (!confirm("Delete this project? This cannot be undone.")) return;
    setDeleting(id);
    await projectsApi.delete(id);
    setProjects(ps => ps.filter(p => p.id !== id));
    setDeleting(null);
  };

  return (
    <div className="min-h-screen" style={{ background: "var(--background)" }}>
      <TopBar breadcrumbs={[{ label: "My Projects" }]} />

      <div className="p-6 max-w-7xl mx-auto animate-fade-up">
        {/* Header row */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-800">My Projects</h2>
            <p className="text-sm text-slate-500 mt-0.5">{projects.length} project{projects.length !== 1 ? "s" : ""} total</p>
          </div>
          <Link href="/projects/new">
            <Button className="gap-2 shadow-sm">
              <Plus className="w-4 h-4" />New project
            </Button>
          </Link>
        </div>

        {/* Search */}
        <div className="relative mb-5 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input placeholder="Search projects..." className="pl-9 bg-white" value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {[1,2,3,4,5,6].map(i => <div key={i} className="skeleton h-52" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="card-elevated py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-4">
              <FolderOpen className="w-8 h-8 text-slate-300" />
            </div>
            <p className="font-semibold text-slate-600">{search ? "No results found" : "No projects yet"}</p>
            <p className="text-sm text-slate-400 mt-1 mb-5">{search ? "Try a different search term" : "Create your first project to get started"}</p>
            {!search && <Link href="/projects/new"><Button><Plus className="w-4 h-4 mr-2" />Create project</Button></Link>}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map(project => {
              const cls = statusCls[project.status] || "badge-slate";
              const label = statusLabel[project.status] || "Draft";
              return (
                <Link key={project.id} href={`/projects/${project.id}`}>
                  <div className="card-elevated card-hover p-5 h-full flex flex-col cursor-pointer group">
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0"
                        style={{ background: "#f5f3ff" }}>
                        <FileText className="w-5 h-5" style={{ color: "#7c3aed" }} />
                      </div>
                      <span className={cls}>{label}</span>
                    </div>

                    <h3 className="font-semibold text-slate-800 text-sm mb-1 group-hover:text-purple-700 transition-colors line-clamp-2 leading-snug">{project.title}</h3>
                    <p className="text-xs text-slate-400 capitalize mb-2">{project.document_type.replace(/_/g, " ")}</p>

                    {project.topic && (
                      <p className="text-xs text-slate-500 line-clamp-2 mb-3 flex-1 leading-relaxed">{project.topic}</p>
                    )}

                    <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-50">
                      <div className="flex items-center gap-3 text-[11px] text-slate-400">
                        <span className="flex items-center gap-1">
                          <BookOpen className="w-3 h-3" />{project.referencing_style}
                        </span>
                        <span>{project.word_count_target.toLocaleString()}w</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1 text-[11px] text-slate-400">
                          <Calendar className="w-3 h-3" />{formatDate(project.created_at)}
                        </span>
                        <button
                          onClick={e => handleDelete(project.id, e)}
                          disabled={deleting === project.id}
                          className="opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 rounded-lg flex items-center justify-center hover:bg-red-50 hover:text-red-500 text-slate-300"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
