import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getServerAuthSession } from '@/lib/auth';
import Link from 'next/link';
import Footer from '@/components/Footer';
import MicroLessonClient from '@/components/MicroLessonClient';
import { ArrowLeft, Sparkles } from 'lucide-react';
import type { Metadata } from 'next';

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
      lessonPath: { select: { slug: true, title: true } },
      contentBlocks: { orderBy: { order: 'asc' } },
    },
  });
  if (!lesson) {
    notFound();
  }

  const instructions = lesson.instructions;
  const title = lesson.title;
  const targetKeys = lesson.targetKeys;
  const xpReward = lesson.xpReward;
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
            {lesson.lessonPath ? `Back to ${lesson.lessonPath.title}` : 'Back to Learn'}
          </Link>

          <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-white">{title}</h1>
              <p className="mt-2 text-sm text-slate-400">{instructions}</p>
              {targetKeys && (
                <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#4f8dfd]/25 bg-[#4f8dfd]/10 px-3 py-1 font-code text-xs uppercase text-[#8ab4ff]">
                  Target Keys: {targetKeys}
                </p>
              )}
            </div>
            {!session?.user?.id && (
              <Link
                href={`/login?callbackUrl=/lesson/${encodeURIComponent(slug)}`}
                className="inline-flex items-center gap-2 rounded-full border border-[#00d4b8]/30 bg-[#00d4b8]/10 px-4 py-2 text-xs font-semibold text-[#00d4b8] transition-colors hover:bg-[#00d4b8]/20"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Sign in to claim +{xpReward} XP
              </Link>
            )}
          </div>

          <MicroLessonClient blocks={blocks} lessonId={lesson.id} xpReward={xpReward} />
        </div>
      </main>
      <Footer />
    </>
  );
}
