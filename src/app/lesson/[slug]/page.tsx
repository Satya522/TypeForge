import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getServerAuthSession } from '@/lib/auth';
import Link from 'next/link';
import Footer from '@/components/Footer';
import MicroLessonClient from '@/components/MicroLessonClient';
import { ArrowLeft, Hand, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import type { Metadata } from 'next';
import { LESSON_PASS_ACCURACY } from '@/lib/curriculum';

interface LessonPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: LessonPageProps): Promise<Metadata> {
  const { slug } = await params;
  const formatted = slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
  return {
    title: formatted,
    description: `Interactive guided lesson: ${formatted} on TypeForge.`,
  };
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { slug } = await params;
  const session = await getServerAuthSession();
  const lesson = await prisma.lesson.findUnique({
    where: { slug },
    include: {
      lessonPath: {
        select: {
          slug: true,
          title: true,
          lessons: {
            orderBy: { order: 'asc' },
            select: { slug: true, title: true, order: true },
          },
        },
      },
      contentBlocks: { orderBy: { order: 'asc' } },
    },
  });
  if (!lesson) {
    notFound();
  }

  const prevLessonRecord =
    lesson.lessonPath?.lessons.find((l) => l.order === lesson.order - 1) ?? null;
  const nextLessonRecord =
    lesson.lessonPath?.lessons.find((l) => l.order > lesson.order) ?? null;

  let isLockedForUser = false;
  if (session?.user?.id && lesson.order > 1) {
    const prereqId = lesson.unlockLessonId ?? null;
    const prereqRow = prereqId
      ? await prisma.userLessonProgress.findUnique({
          where: { userId_lessonId: { userId: session.user.id, lessonId: prereqId } },
          select: { completed: true },
        })
      : prevLessonRecord
        ? await prisma.userLessonProgress.findFirst({
            where: {
              userId: session.user.id,
              lesson: { slug: prevLessonRecord.slug },
            },
            select: { completed: true },
          })
        : null;

    if (!prereqRow?.completed) {
      isLockedForUser = true;
    }
  }

  const blocks = lesson.contentBlocks.map((block) => ({ id: block.id, content: block.content }));

  return (
    <>
      <main
        style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
        className="min-h-screen bg-[#02050b] px-4 pb-16 pt-28 text-slate-100 sm:px-6"
      >
        <div className="mx-auto max-w-4xl">
          <Link
            href={lesson.lessonPath ? `/learn/${lesson.lessonPath.slug}` : '/learn'}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-[#4f8dfd]/40 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {lesson.lessonPath ? `Back to ${lesson.lessonPath.title} Path` : 'Back to Learn'}
          </Link>

          <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-white">{lesson.title}</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-400">{lesson.instructions}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {lesson.targetKeys && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4f8dfd]/25 bg-[#4f8dfd]/10 px-3 py-1 font-code text-xs uppercase text-[#8ab4ff]">
                    Target Keys: {lesson.targetKeys}
                  </span>
                )}
                {lesson.targetFingers && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#a78bfa]/25 bg-[#a78bfa]/10 px-3 py-1 font-code text-xs text-[#c4b5fd]">
                    <Hand className="h-3.5 w-3.5" />
                    {lesson.targetFingers}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00d4b8]/25 bg-[#00d4b8]/10 px-3 py-1 font-code text-xs text-[#00d4b8]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {LESSON_PASS_ACCURACY}%+ Unlock Gate
                </span>
              </div>
            </div>
            {!session?.user?.id && (
              <Link
                href={`/login?callbackUrl=/lesson/${encodeURIComponent(slug)}`}
                className="inline-flex items-center gap-2 rounded-full border border-[#00d4b8]/30 bg-[#00d4b8]/10 px-4 py-2 text-xs font-semibold text-[#00d4b8] transition-colors hover:bg-[#00d4b8]/20"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Sign in to claim +{lesson.xpReward} XP
              </Link>
            )}
          </div>

          {isLockedForUser ? (
            <div className="rounded-2xl border border-amber-500/30 bg-[#070b14] p-8 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-400">
                <Lock className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-white">Lesson Locked</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
                Complete the previous lesson with at least {LESSON_PASS_ACCURACY}% accuracy to unlock{' '}
                <strong className="text-white">{lesson.title}</strong>.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                {prevLessonRecord && (
                  <Link
                    href={`/lesson/${prevLessonRecord.slug}`}
                    className="rounded-full bg-[#00d4b8] px-5 py-2.5 text-xs font-bold text-[#031210] transition hover:brightness-110"
                  >
                    Go to {prevLessonRecord.title}
                  </Link>
                )}
                {lesson.lessonPath && (
                  <Link
                    href={`/learn/${lesson.lessonPath.slug}`}
                    className="rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/[0.08]"
                  >
                    View Track Syllabus
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <MicroLessonClient
              blocks={blocks}
              lessonId={lesson.id}
              xpReward={lesson.xpReward}
              pathSlug={lesson.lessonPath?.slug}
              nextLesson={nextLessonRecord ? { slug: nextLessonRecord.slug, title: nextLessonRecord.title } : null}
            />
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
