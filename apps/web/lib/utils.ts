import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string | Date) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function getScoreColor(score: number): string {
  if (score >= 85) return "text-green-600";
  if (score >= 70) return "text-amber-600";
  return "text-red-600";
}

export function getScoreBg(score: number): string {
  if (score >= 85) return "bg-green-100 text-green-700";
  if (score >= 70) return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
}

export function getConfidenceBadge(level: string) {
  switch (level?.toLowerCase()) {
    case "high": return "score-badge-high";
    case "medium": return "score-badge-medium";
    case "low": case "unsupported": return "score-badge-low";
    default: return "score-badge-medium";
  }
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const DOCUMENT_TYPES = [
  { label: "Academic Report", value: "academic_report", mode: "academic" },
  { label: "Essay", value: "essay", mode: "academic" },
  { label: "Reflection", value: "reflection", mode: "academic" },
  { label: "Dissertation Section", value: "dissertation_section", mode: "academic" },
  { label: "Literature Review", value: "literature_review", mode: "academic" },
  { label: "Case Study", value: "case_study", mode: "academic" },
  { label: "Business Report", value: "business_report", mode: "professional" },
  { label: "Proposal", value: "proposal", mode: "professional" },
  { label: "Policy Document", value: "policy_document", mode: "professional" },
  { label: "Cover Letter", value: "cover_letter", mode: "professional" },
  { label: "LinkedIn Post", value: "linkedin_post", mode: "creator" },
  { label: "Blog Post", value: "blog_post", mode: "creator" },
  { label: "Article", value: "article", mode: "creator" },
  { label: "Custom", value: "custom", mode: "academic" },
];

export const REFERENCING_STYLES = ["Harvard", "APA 7th", "IEEE"];
