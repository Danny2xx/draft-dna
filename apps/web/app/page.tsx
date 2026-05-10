import Link from "next/link";
import { ArrowRight, Dna, BookOpen, Sparkles, Shield, Star, CheckCircle2, Zap, FileText, Quote } from "lucide-react";

const features = [
  { icon: Sparkles, title: "Writing Style Engine", description: "Analyses your previous writing and creates a personal style profile used in every draft." },
  { icon: BookOpen, title: "Evidence-Assisted Drafting", description: "Generates sections using only your uploaded, approved sources. No fake references, ever." },
  { icon: Shield, title: "Citation Checker", description: "Every claim gets a confidence score. Unsupported claims are flagged before you submit." },
  { icon: FileText, title: "Outline Generator", description: "Creates a structured outline aligned to your brief, rubric, and word count in seconds." },
  { icon: Zap, title: "Quality Reports", description: "See your style match score, rubric alignment, citation quality, and authenticity score." },
  { icon: Star, title: "Export Ready", description: "Download polished DOCX or PDF with citations, references, and optional AI use disclosure." },
];

const steps = [
  { num: "01", title: "Upload your writing samples", desc: "The system learns your unique writing style." },
  { num: "02", title: "Create a project", desc: "Add your brief, rubric, topic, and main argument." },
  { num: "03", title: "Upload your sources", desc: "Only approved sources will be cited." },
  { num: "04", title: "Generate your outline", desc: "Aligned to your brief and word count." },
  { num: "05", title: "Draft section by section", desc: "With citations from your sources only." },
  { num: "06", title: "Export your document", desc: "DOCX or PDF with full reference list." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b sticky top-0 bg-white/95 backdrop-blur z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-purple-600 flex items-center justify-center">
              <Dna className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg">DraftDNA</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm text-slate-600 hover:text-slate-900 font-medium">Sign in</Link>
            <Link href="/signup" className="bg-purple-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors">
              Get started free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-br from-navy-900 via-navy-800 to-purple-900 text-white py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-purple-500/20 border border-purple-500/30 rounded-full px-4 py-1.5 text-sm text-purple-300 mb-6">
            <Shield className="w-3.5 h-3.5" />
            Responsible AI writing — not a bypass tool
          </div>
          <h1 className="text-5xl font-bold leading-tight mb-6">
            Write with evidence.<br />
            <span className="text-purple-400">Keep your writing style.</span>
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto mb-10">
            DraftDNA is an AI-powered writing workspace that learns your writing style, analyses your brief,
            uses your approved sources, and helps you create structured, properly referenced drafts that still sound like you.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup" className="bg-purple-600 hover:bg-purple-500 text-white font-semibold px-8 py-3.5 rounded-xl flex items-center gap-2 transition-colors text-lg">
              Start writing for free
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="/login" className="bg-white/10 hover:bg-white/20 text-white font-medium px-8 py-3.5 rounded-xl transition-colors text-lg">
              Sign in
            </Link>
          </div>
          <p className="text-slate-400 text-sm mt-6">No credit card required · Free plan available</p>
        </div>
      </section>

      {/* Trust bar */}
      <section className="border-b bg-slate-50 py-6 px-6">
        <div className="max-w-4xl mx-auto flex flex-wrap justify-center gap-8 text-sm text-slate-500">
          {["No fake references", "Citation confidence scores", "Source transparency", "Your ideas first", "Export-ready documents"].map(t => (
            <div key={t} className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              {t}
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">How DraftDNA works</h2>
          <p className="text-slate-500 text-center mb-12 max-w-xl mx-auto">A structured workflow that keeps you in control of your work from start to finish.</p>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map(({ num, title, desc }) => (
              <div key={num} className="relative">
                <div className="text-5xl font-black text-purple-100 mb-3">{num}</div>
                <h3 className="font-semibold text-slate-800 mb-1">{title}</h3>
                <p className="text-slate-500 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 bg-slate-50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">Everything you need to write better</h2>
          <p className="text-slate-500 text-center mb-12 max-w-xl mx-auto">Built around your style, your sources, and your academic or professional requirements.</p>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="bg-white rounded-xl p-6 shadow-sm border hover:shadow-md transition-shadow">
                <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-purple-600" />
                </div>
                <h3 className="font-semibold text-slate-800 mb-2">{title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Responsible AI statement */}
      <section className="py-20 px-6 bg-navy-900 text-white">
        <div className="max-w-3xl mx-auto text-center">
          <Shield className="w-12 h-12 text-purple-400 mx-auto mb-6" />
          <h2 className="text-3xl font-bold mb-4">Responsible AI, always</h2>
          <p className="text-slate-300 leading-relaxed mb-6">
            DraftDNA is not a Turnitin bypass tool, AI detector remover, or fake reference generator.
            It requires your own ideas, uses only your uploaded sources, and flags every unsupported claim.
          </p>
          <div className="grid sm:grid-cols-3 gap-6 mt-10">
            {[
              { t: "No fake references", d: "Only uploaded, approved sources are cited" },
              { t: "Your ideas first", d: "Academic mode requires your notes and argument" },
              { t: "Full transparency", d: "Every citation shows its confidence score" },
            ].map(({ t, d }) => (
              <div key={t} className="bg-white/5 rounded-xl p-4 border border-white/10">
                <CheckCircle2 className="w-5 h-5 text-green-400 mb-2" />
                <p className="font-medium text-sm">{t}</p>
                <p className="text-slate-400 text-xs mt-1">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">Simple pricing</h2>
          <p className="text-slate-500 text-center mb-12">Start free, upgrade when you need more.</p>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { name: "Free", price: "£0", period: "/month", features: ["1 writing style profile", "2 projects/month", "Basic export", "Harvard referencing"], cta: "Get started", highlight: false },
              { name: "Student", price: "£8", period: "/month", features: ["Academic writing mode", "Brief & rubric upload", "Citation generator", "All referencing styles", "PDF & DOCX export", "Quality reports"], cta: "Start Student plan", highlight: true },
              { name: "Pro", price: "£16", period: "/month", features: ["Unlimited projects", "Multiple style profiles", "Advanced quality checker", "Version history", "Priority AI processing", "Team sharing"], cta: "Start Pro plan", highlight: false },
            ].map(({ name, price, period, features, cta, highlight }) => (
              <div key={name} className={`rounded-xl p-6 border ${highlight ? "border-purple-500 shadow-lg shadow-purple-100 bg-purple-50" : "border-slate-200 bg-white"}`}>
                {highlight && <div className="text-xs font-semibold text-purple-600 uppercase tracking-wide mb-2">Most popular</div>}
                <h3 className="font-bold text-xl mb-1">{name}</h3>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl font-black">{price}</span>
                  <span className="text-slate-400 text-sm">{period}</span>
                </div>
                <ul className="space-y-2 mb-6">
                  {features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm text-slate-600">
                      <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/signup" className={`block text-center py-2.5 rounded-lg font-medium text-sm transition-colors ${highlight ? "bg-purple-600 text-white hover:bg-purple-700" : "bg-slate-100 text-slate-800 hover:bg-slate-200"}`}>
                  {cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6 bg-gradient-to-r from-purple-600 to-navy-800 text-white text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to write with confidence?</h2>
        <p className="text-purple-200 mb-8">Join thousands of students and professionals using DraftDNA.</p>
        <Link href="/signup" className="bg-white text-purple-600 font-bold px-8 py-3.5 rounded-xl hover:bg-purple-50 transition-colors inline-flex items-center gap-2">
          Start for free <ArrowRight className="w-5 h-5" />
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-6 bg-slate-900 text-slate-400 text-sm">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-purple-600 flex items-center justify-center">
              <Dna className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-white">DraftDNA</span>
            <span className="ml-2">© 2025</span>
          </div>
          <div className="flex gap-6">
            <span className="hover:text-white cursor-pointer">Privacy</span>
            <span className="hover:text-white cursor-pointer">Terms</span>
            <span className="hover:text-white cursor-pointer">Responsible AI</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
