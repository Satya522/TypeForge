import { getServerAuthSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Footer from '@/components/Footer';
import Link from 'next/link';
import RoadmapClient from './RoadmapClient';
import { Sparkles } from 'lucide-react';
import { hasPassedLesson } from '@/lib/curriculum';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Roadmap',
  description: 'Your structured typing mastery journey. From beginner to expert.',
};

export const dynamic = 'force-dynamic';

export default async function MapPage() {
  const session = await getServerAuthSession();
  const userId = session?.user?.id ?? null;

  const [paths, progresses, streak] = await Promise.all([
    prisma.lessonPath.findMany({
      include: {
        lessons: {
          orderBy: { order: 'asc' },
          include: {
            contentBlocks: { select: { id: true } },
          },
        },
      },
      orderBy: { order: 'asc' },
    }),
    userId
      ? prisma.userLessonProgress.findMany({ where: { userId } })
      : Promise.resolve([]),
    userId
      ? prisma.streakTracking.findFirst({ where: { userId } })
      : Promise.resolve(null),
  ]);

  const progressMap = Object.fromEntries(progresses.map((p) => [p.lessonId, p]));

  let totalXP = 0;
  let totalCompleted = 0;
  let totalLessons = 0;

  const pathSections = paths.map((path) => {
    let completedCount = 0;

    const lessons = path.lessons.map((lesson, index) => {
      totalLessons++;
      const progress = progressMap[lesson.id];
      const isCompleted = hasPassedLesson(progress);
      const prevLesson = index > 0 ? path.lessons[index - 1] : null;
      const isUnlocked = !userId || index === 0 || (prevLesson && hasPassedLesson(progressMap[prevLesson.id]));

      if (isCompleted) {
        completedCount++;
        totalCompleted++;
        totalXP += lesson.xpReward;
      }

      let status: 'completed' | 'current' | 'locked' = 'locked';
      if (isCompleted) status = 'completed';
      else if (isUnlocked) status = 'current';

      return {
        id: lesson.id,
        slug: lesson.slug,
        title: lesson.title,
        description: lesson.description,
        status,
        stars: progress?.stars ?? 0,
        wpm: progress?.wpm ?? null,
        accuracy: progress?.accuracy ?? null,
        xpReward: lesson.xpReward,
        estimatedTime: lesson.estimatedTime,
        targetKeys: lesson.targetKeys,
      };
    });

    return {
      id: path.id,
      title: path.title,
      slug: path.slug,
      description: path.description,
      difficulty: path.difficulty,
      lessons,
      completedCount,
      totalCount: path.lessons.length,
    };
  });

  return (
    <>
      <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 pb-20 pt-24 sm:px-8 sm:pt-32 xl:px-12">
        {!userId && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#4f8dfd]/25 bg-[#4f8dfd]/[0.06] px-5 py-3.5 text-sm text-slate-200">
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#4f8dfd]" />
              Previewing full public curriculum. Sign in to save lesson XP, stars, and streak progress.
            </span>
            <Link
              href="/login?callbackUrl=/map"
              className="rounded-full bg-[#4f8dfd] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#3b7ef6]"
            >
              Log in
            </Link>
          </div>
        )}
        <RoadmapClient
          paths={pathSections}
          totalXP={totalXP}
          totalCompleted={totalCompleted}
          totalLessons={totalLessons}
          currentStreak={streak?.currentStreak ?? 0}
          longestStreak={streak?.longestStreak ?? 0}
        />
      </main>
      <Footer />
    </>
  );
}
