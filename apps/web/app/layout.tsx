import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";

export const metadata: Metadata = {
  title: "DraftDNA — Write with evidence. Keep your writing style.",
  description: "A personalised writing-style and evidence assistant that helps you turn your own ideas and verified sources into structured, properly referenced drafts.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
