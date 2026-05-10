"use client";
import { useEffect, useState } from "react";
import { BookOpen, FileText, Search } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { styleApi } from "@/lib/api";

export default function GlobalSourcesPage() {
  return (
    <div>
      <TopBar title="Source Library" subtitle="All your uploaded sources across projects" />
      <div className="p-6 animate-fade-in">
        <div className="bg-white rounded-xl border shadow-sm p-8 text-center">
          <BookOpen className="w-12 h-12 text-slate-200 mx-auto mb-4" />
          <h3 className="font-semibold text-slate-600 mb-2">Global source library</h3>
          <p className="text-sm text-slate-400">Your uploaded sources will appear here. Upload sources within individual projects.</p>
        </div>
      </div>
    </div>
  );
}
