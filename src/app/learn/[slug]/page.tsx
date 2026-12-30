import { getServerAuthSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Hand, Layers, Lock, Play, ShieldCheck, Sparkles } from 'lucide-react';
import type { Metadata } from 'next';
import { LESSON_PASS_ACCURACY, hasPassedLesson } from '@/lib/curriculum';

interface LearnPathPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: LearnPathPageProps): Promise<Metadata> {
  const { slug } = await params;
  const label = slug.charAt(0).toUpperCase() + slug.slice(1);
  return {
    title: `${label} Path`,
    description: `Structured ${label.toLowerCase()} typing lessons with 95%+ accuracy mastery gating on TypeForge.`,
  };
}

export default async function LearnPathPage({ params }: LearnPathPageProps) {
  const { slug } = await params;
  const path = await prisma.lessonPath.findUnique({
    where: { slug },
    include: {
      lessons: {
        orderBy: { order: 'asc' },
        include: { _count: { select: { contentBlocks: true } } },
      },
    },
  });
  if (!path) notFound();

  const session = await getServerAuthSession();
  const userId = session?.user?.id;
  let progressMap: Record<string, { completed?: boolean; wpm?: number | null; accuracy?: number | null }> = {};
  if (userId) {
    const progresses = await prisma.userLessonProgress.findMany({
      where: { userId, lessonId: { in: path.lessons.map((l) => l.id) } },
    });
    progressMap = Object.fromEntries(progresses.map((p) => [p.lessonId, p]));
  }

  const completedCount = path.lessons.filter((l) => hasPassedLesson(progressMap[l.id])).length;
  const totalDrills = path.lessons.reduce((sum, l) => sum + l._count.contentBlocks, 0);
  const nextActiveLesson =
    path.lessons.find((lesson, index) => {
      const unlocked = !userId || index === 0 || hasPassedLesson(progressMap[path.lessons[index - 1].id]);
      return unlocked && !hasPassedLesson(progressMap[lesson.id]);
    }) ?? path.lessons[0];

  return (
    <>
      <main
        style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
        className="min-h-screen bg-[#02050b] px-4 pb-20 pt-28 text-slate-100 sm:px-6"
      >
        <div className="mx-auto max-w-4xl">
          <Link
            href="/learn"
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-[#4f8dfd]/40 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Learning Paths
          </Link>

          <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-8">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#4f8dfd]/30 bg-[#4f8dfd]/10 px-3 py-1 font-code text-[11px] uppercase tracking-[0.2em] text-[#4f8dfd]">
                  {path.difficulty} Curriculum
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-code text-[11px] text-slate-300">
                  <Layers className="h-3.5 w-3.5 text-[#a78bfa]" />
                  {path.lessons.length} Lessons · {totalDrills} Drills
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00d4b8]/30 bg-[#00d4b8]/10 px-3 py-1 font-code text-[11px] text-[#00d4b8]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {LESSON_PASS_ACCURACY}%+ Accuracy Unlock Gate
                </span>
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {path.title} Path
              </h1>
              {path.description && (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
                  {path.description}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {nextActiveLesson && (
                <Link
                  href={`/lesson/${nextActiveLesson.slug}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#4f8dfd] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#3b7ef6]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  {completedCount > 0 ? `Resume: ${nextActiveLesson.title}` : `Start #1: ${nextActiveLesson.title}`}
                </Link>
              )}
              {userId ? (
                <div className="rounded-xl border border-white/[0.08] bg-[#060b16] px-4 py-2 text-right">
                  <p className="font-code text-[10px] uppercase tracking-widest text-slate-500">Path Progress</p>
                  <p className="font-code text-sm font-bold text-[#00d4b8]">
                    {completedCount} / {path.lessons.length} mastered
                  </p>
                </div>
              ) : (
                <Link
                  href={`/login?callbackUrl=/learn/${encodeURIComponent(path.slug)}`}
                  className="inline-flex items-center gap-2 rounded-full border border-[#00d4b8]/30 bg-[#00d4b8]/10 px-4 py-2 text-xs font-semibold text-[#00d4b8] transition-colors hover:bg-[#00d4b8]/20"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Sign in to save XP & unlock progression
                </Link>
              )}
            </div>
          </div>

          <div className="space-y-4">
            {path.lessons.map((lesson, index) => {
              const progress = progressMap[lesson.id];
              const passed = hasPassedLesson(progress);
              const unlocked = !userId || index === 0 || hasPassedLesson(progressMap[path.lessons[index - 1].id]);
              return (
                <div
                  key={lesson.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#060b16] p-5 transition-colors hover:border-[#4f8dfd]/35 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="mb-1 flex flex-wrap items-center gap-2.5">
                      <span className="font-code text-xs text-slate-500">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h2 className="text-lg font-semibold text-white">{lesson.title}</h2>
                      <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-code text-[10px] uppercase tracking-wider text-slate-400">
                        +{lesson.xpReward} XP
                      </span>
                    </div>
                    <p className="text-sm text-slate-400">
                      {lesson.description || 'Structured typing lesson.'}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {Math.max(1, Math.round((lesson.estimatedTime || 60) / 60))} min
                      </span>
                      <span>
                        Keys: <span className="font-code text-slate-300">{lesson.targetKeys}</span>
                      </span>
                      {lesson.targetFingers && (
                        <span className="inline-flex items-center gap-1 text-slate-400">
                          <Hand className="h-3.5 w-3.5 text-[#4f8dfd]" />
                          {lesson.targetFingers}
                        </span>
                      )}
                      {progress?.wpm != null && progress?.accuracy != null && (
                        <span className="font-code text-[#00d4b8]">
                          Best: {Math.round(progress.wpm)} WPM · {Math.round(progress.accuracy)}%
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    {passed ? (
                      <Link
                        href={`/lesson/${lesson.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#00d4b8]/35 bg-[#00d4b8]/10 px-4 py-2 text-xs font-semibold text-[#00d4b8] transition-colors hover:bg-[#00d4b8]/20"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mastered · Replay
                      </Link>
                    ) : !unlocked ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-medium text-slate-500">
                        <Lock className="h-3.5 w-3.5" />
                        Pass prev at {LESSON_PASS_ACCURACY}%+
                      </span>
                    ) : (
                      <Link
                        href={`/lesson/${lesson.slug}`}
                        className="inline-flex items-center gap-2 rounded-full bg-[#4f8dfd] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#3b7ef6]"
                      >
                        Start Lesson
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
