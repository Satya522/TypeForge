import { getServerAuthSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { Award, BadgeCheck, CircleOff, Flame, Sparkles, Target } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Achievements & Challenges',
  description: 'Track milestone badges, streak trophies, and focused typing challenges on TypeForge.',
};

export const dynamic = 'force-dynamic';

const CHALLENGES = [
  {
    title: 'Zero-Drift Home Row',
    target: '98%+ accuracy for 60s on home-row fundamentals',
    xp: '+150 XP',
    href: '/lesson/home-row-basics',
  },
  {
    title: 'TypeScript Flow Sprint',
    target: 'Complete a code practice run without symbol hesitations',
    xp: '+220 XP',
    href: '/code-practice',
  },
  {
    title: 'Adaptive Weakness Drill',
    target: 'Clear an AI-generated diagnostic passage above 70 WPM',
    xp: '+260 XP',
    href: '/ai-practice',
  },
];

interface AchievementsPageProps {
  searchParams?: Promise<{ view?: string }>;
}

export default async function AchievementsPage({ searchParams }: AchievementsPageProps) {
  const resolvedParams = searchParams ? await searchParams : {};
  const activeView = resolvedParams?.view === 'challenges' ? 'challenges' : 'badges';

  const session = await getServerAuthSession();
  const userId = session?.user?.id;

  const [achievements, userAchievements] = await Promise.all([
    prisma.achievement.findMany({ orderBy: { createdAt: 'asc' } }),
    userId ? prisma.userAchievement.findMany({ where: { userId } }) : Promise.resolve([]),
  ]);

  const achievedMap = new Map(userAchievements.map((ua) => [ua.achievementId, ua.achievedAt]));

  return (
    <>
      <main
        style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
        className="min-h-screen bg-[#02050b] px-4 pb-20 pt-28 text-slate-100 sm:px-6"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#ffcf4a]/30 bg-[#ffcf4a]/10 px-3 py-1 font-code text-[11px] uppercase tracking-[0.2em] text-[#ffcf4a]">
                <Award className="h-3.5 w-3.5" />
                Mastery & Milestones
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {activeView === 'challenges' ? 'Focused Typing Challenges' : 'Achievements & Badges'}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-400">
                {activeView === 'challenges'
                  ? 'Pick a targeted sprint goal below to break speed plateaus and earn mastery XP.'
                  : 'Every speed milestone, clean streak, and precision session unlocks permanent recognition.'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/achievements"
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  activeView === 'badges'
                    ? 'bg-[#4f8dfd] text-white'
                    : 'border border-white/10 bg-white/[0.04] text-slate-300 hover:text-white'
                }`}
              >
                Badges
              </Link>
              <Link
                href="/achievements?view=challenges"
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  activeView === 'challenges'
                    ? 'bg-[#ffcf4a] text-slate-950'
                    : 'border border-white/10 bg-white/[0.04] text-slate-300 hover:text-white'
                }`}
              >
                Challenges
              </Link>
            </div>
          </div>

          {!userId && (
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#4f8dfd]/25 bg-[#4f8dfd]/[0.06] px-5 py-4">
              <div className="flex items-center gap-3 text-sm text-slate-200">
                <Sparkles className="h-4 w-4 shrink-0 text-[#4f8dfd]" />
                <span>Sign in to track your unlocked badges, timestamps, and challenge XP.</span>
              </div>
              <Link
                href={
                  activeView === 'challenges'
                    ? '/login?callbackUrl=%2Fachievements%3Fview%3Dchallenges'
                    : '/login?callbackUrl=%2Fachievements'
                }
                className="rounded-full bg-[#4f8dfd] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#3b7ef6]"
              >
                Sign in
              </Link>
            </div>
          )}

          {activeView === 'challenges' && (
            <section className="mb-10 grid gap-5 md:grid-cols-3">
              {CHALLENGES.map((challenge) => (
                <div
                  key={challenge.title}
                  className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#060b16] p-6 transition-colors hover:border-[#ffcf4a]/35"
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#ffcf4a]/25 bg-[#ffcf4a]/10 text-[#ffcf4a]">
                        <Target className="h-5 w-5" />
                      </span>
                      <span className="rounded-full border border-[#ffcf4a]/25 bg-[#ffcf4a]/10 px-3 py-1 font-code text-[11px] font-semibold text-[#ffcf4a]">
                        {challenge.xp}
                      </span>
                    </div>
                    <h2 className="text-lg font-semibold text-white">{challenge.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">{challenge.target}</p>
                  </div>
                  <Link
                    href={challenge.href}
                    className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#4f8dfd]/50 hover:bg-[#4f8dfd]/15"
                  >
                    <Flame className="h-3.5 w-3.5 text-[#ffcf4a]" />
                    Attempt Challenge
                  </Link>
                </div>
              ))}
            </section>
          )}

          {achievements.length === 0 ? (
            <div className="rounded-2xl border border-white/[0.08] bg-[#060b16] p-8 text-center text-sm text-slate-400">
              Complete typing sessions to unlock milestone achievements.
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {achievements.map((ach) => {
                const achievedAt = achievedMap.get(ach.id);
                const achieved = Boolean(achievedAt);
                return (
                  <div
                    key={ach.id}
                    className={`rounded-2xl border p-5 transition-colors ${
                      achieved
                        ? 'border-[#00d4b8]/35 bg-[#060e19]'
                        : 'border-white/[0.08] bg-[#050a14]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-base font-semibold text-white">{ach.name}</h2>
                      {achieved ? (
                        <BadgeCheck className="h-5 w-5 shrink-0 text-[#00d4b8]" />
                      ) : (
                        <CircleOff className="h-5 w-5 shrink-0 text-slate-600" />
                      )}
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">{ach.description}</p>
                    <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 font-code text-[11px] text-slate-500">
                      <span>+{ach.xpReward} XP</span>
                      {achieved && achievedAt ? (
                        <span className="text-[#00d4b8]">
                          {new Date(achievedAt).toLocaleDateString()}
                        </span>
                      ) : (
                        <span>Locked</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
