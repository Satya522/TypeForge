import Link from 'next/link';
import Footer from '@/components/Footer';
import prisma from '@/lib/prisma';
import LearnPathCards from './LearnPathCards';
import { Outfit } from 'next/font/google';

const outfit = Outfit({ subsets: ['latin'] });

export const metadata = {
  title: 'Learning Paths',
  description: 'Browse lesson paths and start your typing journey.',
};

export const dynamic = 'force-dynamic';

type LearnFilter = 'home-row' | 'beginner' | 'advanced' | null;

function resolveFilter(view?: string, level?: string): LearnFilter {
  if (view === 'home-row') return 'home-row';
  if (level === 'beginner') return 'beginner';
  if (level === 'advanced') return 'advanced';
  return null;
}

export default async function LearnPage({
  searchParams,
}: {
  searchParams?: Promise<{ view?: string; level?: string }>;
}) {
  const params = (await searchParams) ?? {};
  const activeFilter = resolveFilter(params.view, params.level);
  const lessonPaths = await prisma.lessonPath.findMany({
    orderBy: { order: 'asc' },
    include: { lessons: { select: { id: true } } },
  });

  const serializedPaths = lessonPaths.map((path) => ({
    id: path.id,
    slug: path.slug,
    title: path.title,
    description: path.description,
    lessonCount: path.lessons.length,
  }));

  return (
    <>
      <main className={`relative min-h-screen overflow-x-hidden bg-[#02050b] selection:bg-zinc-800 ${outfit.className}`}>
        {/* Sleek, Dark Noise & Gradient Background */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
           {/* Spotlight at the top center */}
           <div className="absolute left-1/2 top-[-20%] h-[600px] w-[800px] max-w-[92vw] -translate-x-1/2 rounded-full bg-zinc-800/15 blur-[120px]" />
           {/* Grid */}
           <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-32 pb-24 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-16 flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/[0.08] bg-white/[0.02] px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-300 backdrop-blur-md shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
              <span className="relative flex h-1.5 w-1.5 items-center justify-center">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-indigo-500"></span>
              </span>
              Learning Paths
            </div>
            
            <h1 className="relative mt-8 text-5xl font-extrabold tracking-tighter sm:text-6xl lg:text-7xl leading-[1.05]">
              {/* Vibrant Background Aura */}
              <div className="pointer-events-none absolute inset-0 -z-10 mx-auto w-full max-w-full blur-[100px] bg-gradient-to-tr from-indigo-500/40 via-purple-500/20 to-cyan-500/40 opacity-70" />
              
              <span className="bg-gradient-to-br from-white via-white to-white/40 bg-clip-text text-transparent drop-shadow-sm">
                Master the keyboard.
              </span>
              <br/>
              {/* Premium Vibrant Gradient */}
              <span className="bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent drop-shadow-[0_0_25px_rgba(99,102,241,0.5)]">
                Move cleaner.
              </span>
            </h1>
            
            <p className="mt-8 max-w-2xl text-[15px] sm:text-[17px] leading-relaxed text-zinc-400 font-medium tracking-tight">
              Three paths. One goal — <span className="text-zinc-200">precision-first typing that sticks.</span><br className="hidden sm:block" /> Pick your level and let structured practice do the rest.
            </p>
          </div>

          {/* Active filter pill when launched from Browse menu */}
          {activeFilter && (
            <div className="-mt-8 mb-8 flex items-center justify-center gap-3">
              <span className="rounded-full border border-[#4f8dfd]/30 bg-[#4f8dfd]/10 px-3.5 py-1 text-xs font-semibold text-[#8ab4f8]">
                Focused Track: {activeFilter === 'home-row' ? 'Home Row Mastery' : activeFilter === 'beginner' ? 'Beginner Track' : 'Advanced Track'}
              </span>
              <Link
                href="/learn"
                className="text-xs font-medium text-slate-300 underline decoration-white/20 transition hover:text-white"
              >
                Show all paths
              </Link>
            </div>
          )}

          {/* Path Sections */}
          {serializedPaths.length === 0 ? (
            <p className="text-center text-zinc-400 mt-20">No paths available yet.</p>
          ) : (
            <LearnPathCards paths={serializedPaths} activeFilter={activeFilter} />
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
