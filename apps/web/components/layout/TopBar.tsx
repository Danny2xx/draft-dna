"use client";
import { Bell, Search, ChevronRight } from "lucide-react";
import { getUser } from "@/lib/auth";
import { useEffect, useState } from "react";

interface TopBarProps {
  title?: string;
  subtitle?: string;
  breadcrumbs?: { label: string; href?: string }[];
}

export function TopBar({ title, subtitle, breadcrumbs }: TopBarProps) {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    setUser(getUser());
  }, []);

  const initials = user?.name
    ? user.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  return (
    <header className="h-[60px] bg-white border-b border-slate-100 flex items-center justify-between px-6 sticky top-0 z-30"
      style={{ boxShadow: "0 1px 0 0 #f1f5f9" }}>
      <div className="flex items-center gap-1 min-w-0">
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <div className="flex items-center gap-1 text-sm text-slate-400 min-w-0">
            {breadcrumbs.map((b, i) => (
              <span key={i} className="flex items-center gap-1 min-w-0">
                {i > 0 && <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />}
                <span className={i === breadcrumbs.length - 1 ? "font-semibold text-slate-800 truncate" : "hover:text-slate-600 cursor-pointer truncate"}>
                  {b.label}
                </span>
              </span>
            ))}
          </div>
        ) : (
          <div className="min-w-0">
            {title && <h1 className="text-[15px] font-semibold text-slate-800 leading-none">{title}</h1>}
            {subtitle && <p className="text-xs text-slate-400 mt-0.5 truncate">{subtitle}</p>}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 flex-shrink-0 ml-4">
        <button className="w-8 h-8 rounded-lg hover:bg-slate-50 flex items-center justify-center transition-colors relative group">
          <Bell className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
        </button>

        <div className="w-px h-5 bg-slate-100 mx-1" />

        <div className="flex items-center gap-2.5 cursor-pointer group">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
            style={{ background: "linear-gradient(135deg, #7c3aed, #5b21b6)" }}>
            {initials}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-slate-700 leading-none">{user?.name?.split(" ")[0] || "User"}</p>
            <p className="text-[11px] text-slate-400 mt-0.5" suppressHydrationWarning>Free plan</p>
          </div>
        </div>
      </div>
    </header>
  );
}
