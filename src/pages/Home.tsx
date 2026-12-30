import { Link } from 'react-router-dom';
import { ArrowRight, BellRing, ClipboardCheck, FileSearch, Landmark, Link2, Lock, Scale, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';

const DOORS = [
  {
    to: '/app',
    icon: Lock,
    title: 'Sign in to your firm',
    body: 'Your clients, their document checklists, upload links and cases, saved for your whole firm with a full audit trail.',
    cta: 'Sign in',
    primary: true,
  },
  {
    to: '/practice',
    icon: Users,
    title: 'Practice demo',
    body: 'Ten sample clients at every stage of the season. No account needed; everything stays in your browser.',
    cta: 'Open the demo',
  },
  {
    to: '/walkthrough',
    icon: Sparkles,
    title: 'AI walkthrough',
    body: 'One client, end to end: documents read with cited sources, reconciliation against AIS, both regimes computed, an assistant whose figures are checked.',
    cta: 'Start the walkthrough',
  },
];

const FEATURES = [
  { icon: ClipboardCheck, title: 'Checklist per client', body: 'Required documents follow from each client’s year: salary, rent, loans, capital gains, business.' },
  { icon: BellRing, title: 'Reminders that list only what’s missing', body: 'One click writes the WhatsApp message, with the client’s private upload link.' },
  { icon: Link2, title: 'Private upload links', body: 'Clients upload from their phone with no login. A link reaches one case and can only add files.' },
  { icon: FileSearch, title: 'Every figure has a source', body: 'Extracted values carry the exact line they came from, and are checked against it.' },
  { icon: Scale, title: 'A tax engine, not a guess', body: 'Old and new regime computed by deterministic rules for FY 2024-25, with every step shown.' },
  { icon: ShieldCheck, title: 'Firms kept apart', body: 'Each firm’s clients and files are isolated, tested against a real database on every change.' },
];

/** The front door: who this is for, and the three ways in. */
export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 md:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-saffron flex items-center justify-center flex-shrink-0">
              <Landmark className="w-4 h-4 text-sidebar-primary-foreground" />
            </div>
            <span className="font-semibold truncate">Tax Companion</span>
          </div>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Button asChild size="sm"><Link to="/app">Sign in</Link></Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 md:px-6">
        <section className="py-12 md:py-16 max-w-3xl">
          <p className="text-sm font-medium text-accent">For CA firms filing income-tax returns</p>
          <h1 className="font-display text-4xl md:text-5xl font-semibold leading-tight mt-3">
            Chase fewer documents. Review figures you can trust.
          </h1>
          <p className="text-lg text-muted-foreground mt-4">
            See every client’s missing documents at a glance, send reminders with a private upload link, and let AI read what arrives,
            with every figure traced to its source and the CA in charge of sign-off.
          </p>
        </section>

        <section aria-label="Ways in" className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {DOORS.map((d) => (
            <Link
              key={d.to}
              to={d.to}
              className={`stat-card group flex flex-col gap-3 hover:border-accent transition-colors ${d.primary ? 'ring-1 ring-primary/30' : ''}`}
            >
              <d.icon className="w-6 h-6 text-accent" aria-hidden />
              <div className="flex-1">
                <h2 className="font-semibold text-lg">{d.title}</h2>
                <p className="text-sm text-muted-foreground mt-1">{d.body}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-primary group-hover:underline">
                {d.cta} <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          ))}
        </section>

        <section aria-labelledby="feat-h" className="py-14">
          <h2 id="feat-h" className="font-display text-2xl font-semibold">What’s in it</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6 mt-6">
            {FEATURES.map((f) => (
              <div key={f.title} className="flex gap-3">
                <f.icon className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" aria-hidden />
                <div>
                  <h3 className="font-medium">{f.title}</h3>
                  <p className="text-sm text-muted-foreground mt-0.5">{f.body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-6xl px-4 md:px-6 py-6 text-xs text-muted-foreground">
          Sample data is fictional. Tax rules cover FY 2024-25 (AY 2025-26). A CA reviews and signs off every return.
        </div>
      </footer>
    </div>
  );
}
