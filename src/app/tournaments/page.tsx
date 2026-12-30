import Footer from '@/components/Footer';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Tournaments',
  description: 'Upcoming seasonal typing brackets and scheduled TypeForge competitions.',
};

export default function TournamentsPage() {
  const tournaments = [
    {
      id: 1,
      name: 'Weekly Sprint Bracket',
      date: 'Q1 2027 · Scheduled',
      description: '30-second high-velocity knockouts across verified brackets.',
    },
    {
      id: 2,
      name: 'Accuracy Showdown',
      date: 'Q1 2027 · Scheduled',
      description: '60-second 98%+ minimum accuracy survival challenge.',
    },
    {
      id: 3,
      name: 'Developer Code Open',
      date: 'Q2 2027 · Scheduled',
      description: '120-second TypeScript and Python endurance qualifiers.',
    },
  ];

  return (
    <div
      style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
      className="flex min-h-screen flex-col bg-[#02050b] text-slate-100"
    >
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-16 pt-28 sm:px-6">
        <span className="inline-flex rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-code text-[11px] uppercase tracking-[0.2em] text-amber-300">
          Coming Soon
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-white">Tournaments</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
          Scheduled live multi-round brackets are currently in development for an upcoming release. In the meantime, test your pace in Solo vs Ghost Bots or ranked practice drills.
        </p>

        <div className="mt-8 divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#060b16]">
          {tournaments.map((t) => (
            <div key={t.id} className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-semibold text-white">{t.name}</h2>
                <p className="mt-1 text-sm text-slate-400">{t.description}</p>
                <p className="mt-2 font-code text-xs text-slate-500">{t.date}</p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1 font-code text-[10px] uppercase tracking-wider text-amber-300">
                  Coming Soon
                </span>
                <Link
                  href="/race"
                  className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-[#4f8dfd]/50 hover:text-white"
                >
                  Practice Race
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
