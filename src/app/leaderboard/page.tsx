import { getServerAuthSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Footer from '@/components/Footer';
import { ProfileHoverCard } from '@/components/profile';
import { Avatar } from '@/components/ui/avatar';
import { getDisplayName, getResolvedAvatarUrl } from '@/lib/profile';
import Link from 'next/link';
import { Sparkles, Trophy } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Leaderboard',
  description: 'Global WPM speed and precision accuracy rankings on TypeForge.',
};

export const dynamic = 'force-dynamic';

function normalizePeriod(period?: string): 'daily' | 'weekly' | 'all' {
  if (period === 'weekly' || period === 'all') return period;
  return 'daily';
}

function getDateRange(period: 'daily' | 'weekly' | 'all') {
  const now = new Date();
  switch (period) {
    case 'weekly': {
      const start = new Date();
      start.setDate(now.getDate() - 7);
      return start;
    }
    case 'all':
      return undefined;
    case 'daily':
    default: {
      const start = new Date();
      start.setDate(now.getDate() - 1);
      return start;
    }
  }
}

interface LeaderboardPageProps {
  searchParams: Promise<{ period?: string }>;
}

export default async function LeaderboardPage({ searchParams }: LeaderboardPageProps) {
  const session = await getServerAuthSession();
  const { period: rawPeriod } = await searchParams;
  const period = normalizePeriod(rawPeriod);
  const since = getDateRange(period);

  const leaderboard = await prisma.practiceSession.groupBy({
    by: ['userId'],
    where: {
      type: 'PRACTICE',
      sessionDuration: { gte: 5 },
      accuracy: { gte: 50 },
      ...(since ? { createdAt: { gte: since } } : {}),
    },
    _max: {
      wpm: true,
    },
    _avg: {
      accuracy: true,
    },
    take: 25,
    orderBy: [
      { _max: { wpm: 'desc' } },
      { _avg: { accuracy: 'desc' } },
    ],
  });

  const userIds = leaderboard.map((entry) => entry.userId);
  const users = userIds.length
    ? await prisma.user.findMany({
        where: { id: { in: userIds } },
        select: {
          avatarUrl: true,
          email: true,
          handle: true,
          id: true,
          image: true,
          name: true,
          nickname: true,
          rankTier: true,
          username: true,
        },
      })
    : [];
  const userMap = Object.fromEntries(users.map((u) => [u.id, u]));

  return (
    <>
      <main
        style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
        className="min-h-screen bg-[#02050b] px-4 pb-16 pt-28 text-slate-100 sm:px-6"
      >
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#ffcf4a]/30 bg-[#ffcf4a]/10 px-3 py-1 font-code text-[11px] uppercase tracking-[0.2em] text-[#ffcf4a]">
                <Trophy className="h-3.5 w-3.5" />
                Global Rankings
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-white">Leaderboard</h1>
              <p className="mt-1 text-sm text-slate-400">
                Top verified typing velocity and consistency across TypeForge sessions.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { key: 'daily', label: 'Daily' },
                { key: 'weekly', label: 'Weekly' },
                { key: 'all', label: 'All-time' },
              ].map((tab) => (
                <Link
                  key={tab.key}
                  href={`?period=${tab.key}`}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    period === tab.key
                      ? 'bg-[#4f8dfd] text-white'
                      : 'border border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/20 hover:text-white'
                  }`}
                >
                  {tab.label}
                </Link>
              ))}
            </div>
          </div>

          {!session?.user?.id && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#4f8dfd]/25 bg-[#4f8dfd]/[0.06] px-5 py-3.5 text-sm text-slate-200">
              <span className="inline-flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#4f8dfd]" />
                Sign in to record official scores on the global board.
              </span>
              <Link
                href="/login?callbackUrl=/leaderboard"
                className="rounded-full bg-[#4f8dfd] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#3b7ef6]"
              >
                Log in
              </Link>
            </div>
          )}

          {leaderboard.length === 0 ? (
            <div className="rounded-2xl border border-white/[0.08] bg-[#060b16] p-10 text-center">
              <p className="text-sm text-slate-400">
                No completed runs recorded for this period yet.
              </p>
              <Link
                href="/practice"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#4f8dfd] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#3b7ef6]"
              >
                Start a Practice Session
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#060b16]">
              <table className="w-full min-w-[460px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/[0.08] font-code text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="px-5 py-3.5">Rank</th>
                    <th className="px-5 py-3.5">Typist</th>
                    <th className="px-5 py-3.5">Best WPM</th>
                    <th className="px-5 py-3.5">Avg Accuracy</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((entry, idx) => {
                    const user = userMap[entry.userId];
                    return (
                      <tr
                        key={entry.userId}
                        className="border-b border-white/[0.05] text-sm last:border-b-0 hover:bg-white/[0.02]"
                      >
                        <td className="px-5 py-3.5 font-code text-slate-300">#{idx + 1}</td>
                        <td className="px-5 py-3.5 text-slate-200">
                          <ProfileHoverCard
                            userId={user?.id}
                            fallbackAvatarUrl={getResolvedAvatarUrl(user)}
                            fallbackName={getDisplayName(user, 'User')}
                          >
                            <div className="inline-flex items-center gap-3">
                              <Avatar
                                src={getResolvedAvatarUrl(user)}
                                name={getDisplayName(user, 'User')}
                                size={28}
                                className="ring-1 ring-white/10"
                                fallbackClassName="text-[11px]"
                              />
                              <span>{getDisplayName(user, 'User')}</span>
                            </div>
                          </ProfileHoverCard>
                        </td>
                        <td className="px-5 py-3.5 font-code font-semibold text-[#00d4b8]">
                          {entry._max.wpm?.toFixed(0)}
                        </td>
                        <td className="px-5 py-3.5 font-code text-slate-300">
                          {entry._avg.accuracy?.toFixed(1)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
