"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, FolderOpen, Library, Sparkles,
  Settings, LogOut, Dna, ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { clearAuth, getUser } from "@/lib/auth";
import { useEffect, useState } from "react";

const NAVY = "#0d1526";
const NAVY_BORDER = "rgba(255,255,255,0.07)";
const PURPLE = "#7c3aed";

const navGroups = [
  {
    label: "Workspace",
    items: [
      { label: "Dashboard",   href: "/dashboard", icon: LayoutDashboard },
      { label: "My Projects", href: "/projects",  icon: FolderOpen },
    ],
  },
  {
    label: "Tools",
    items: [
      { label: "Source Library", href: "/sources", icon: Library },
      { label: "Writing Style",  href: "/style",   icon: Sparkles },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

export function Sidebar() {
  const pathname  = usePathname();
  const router    = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => { setUser(getUser()); }, []);

  const isActive = (href: string) =>
    pathname === href || (href !== "/dashboard" && pathname.startsWith(href));

  const initials = user?.name
    ? user.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  return (
    <aside
      style={{
        width: 240,
        background: NAVY,
        borderRight: `1px solid ${NAVY_BORDER}`,
        position: "fixed",
        left: 0,
        top: 0,
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        zIndex: 40,
        overflowY: "auto",
      }}
    >
      {/* Logo */}
      <div style={{ padding: "20px 20px 16px" }}>
        <Link href="/dashboard" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
          <div style={{
            width: 32, height: 32, borderRadius: 10, flexShrink: 0,
            background: "linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Dna style={{ width: 17, height: 17, color: "#fff" }} />
          </div>
          <div>
            <div style={{ color: "#fff", fontWeight: 700, fontSize: 15, lineHeight: 1 }}>DraftDNA</div>
            <div style={{ color: "#64748b", fontSize: 10, marginTop: 3, fontWeight: 500 }}>Write with evidence.</div>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "4px 12px", overflowY: "auto" }}>
        {navGroups.map(group => (
          <div key={group.label} style={{ marginBottom: 20 }}>
            <div style={{
              fontSize: 10, fontWeight: 600, letterSpacing: "0.08em",
              textTransform: "uppercase", color: "#475569",
              padding: "0 8px", marginBottom: 4,
            }}>
              {group.label}
            </div>
            {group.items.map(({ label, href, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link key={href} href={href} style={{ textDecoration: "none", display: "block" }}>
                  <div style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "9px 10px", borderRadius: 10, marginBottom: 2,
                    cursor: "pointer", transition: "all 0.15s",
                    background: active ? "rgba(124,58,237,0.2)" : "transparent",
                    borderLeft: active ? `2px solid ${PURPLE}` : "2px solid transparent",
                    color: active ? "#c4b5fd" : "#94a3b8",
                    fontWeight: active ? 600 : 500,
                    fontSize: 13,
                  }}
                    onMouseEnter={e => { if (!active) { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"; (e.currentTarget as HTMLElement).style.color = "#e2e8f0"; } }}
                    onMouseLeave={e => { if (!active) { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = "#94a3b8"; } }}
                  >
                    <Icon style={{ width: 15, height: 15, flexShrink: 0 }} />
                    <span style={{ flex: 1 }}>{label}</span>
                    {active && <ChevronRight style={{ width: 12, height: 12, opacity: 0.5 }} />}
                  </div>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Plan badge */}
      <div style={{ padding: "0 12px 8px" }}>
        <div style={{
          borderRadius: 12, padding: "10px 12px",
          background: "rgba(124,58,237,0.12)",
          border: "1px solid rgba(124,58,237,0.25)",
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: "#c4b5fd" }}>Free Plan</span>
            <span style={{
              fontSize: 9, fontWeight: 600, padding: "2px 6px", borderRadius: 20,
              background: "rgba(124,58,237,0.3)", color: "#ddd6fe", letterSpacing: "0.05em",
            }}>FREE</span>
          </div>
          <div style={{ fontSize: 11, color: "#64748b", marginBottom: 8 }}>2 projects / month</div>
          <div style={{ height: 3, borderRadius: 4, background: "rgba(255,255,255,0.08)" }}>
            <div style={{ height: "100%", width: "40%", borderRadius: 4, background: PURPLE }} />
          </div>
        </div>
      </div>

      {/* User + logout */}
      <div style={{ padding: "10px 12px 16px", borderTop: `1px solid ${NAVY_BORDER}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <div style={{
            width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
            background: "linear-gradient(135deg, #7c3aed, #5b21b6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", fontSize: 11, fontWeight: 700,
          }}>
            {initials}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {user?.name || "User"}
            </div>
            <div style={{ fontSize: 10, color: "#475569", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginTop: 1 }}>
              {user?.email || ""}
            </div>
          </div>
        </div>
        <button
          onClick={() => { clearAuth(); router.push("/login"); }}
          style={{
            display: "flex", alignItems: "center", gap: 8, width: "100%",
            padding: "7px 8px", borderRadius: 8, border: "none", background: "transparent",
            color: "#475569", fontSize: 12, fontWeight: 500, cursor: "pointer",
            transition: "all 0.15s",
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.1)"; (e.currentTarget as HTMLElement).style.color = "#fca5a5"; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = "#475569"; }}
        >
          <LogOut style={{ width: 13, height: 13 }} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
