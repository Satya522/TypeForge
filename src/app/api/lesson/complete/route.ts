import { NextRequest, NextResponse } from 'next/server';
import { getServerAuthSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { z } from 'zod';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/request-security';
import { LESSON_PASS_ACCURACY } from '@/lib/curriculum';
import { evaluateAndGrantBaseAchievements } from '@/lib/achievements';

const bodySchema = z.object({
  lessonId: z.string(),
  wpm: z.number().min(0).max(400),
  rawWpm: z.number().min(0).max(500),
  accuracy: z.number().min(0).max(100),
  errors: z.number().int().min(0).max(10000),
  duration: z.number().int().min(1_000).max(60 * 60 * 1000),
  telemetry: z.unknown().optional(),
});

export async function POST(req: NextRequest) {
  const session = await getServerAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const ip = getClientIp(req);
    const rateLimit = checkRateLimit(`lesson-complete:${session.user.id}:${ip}`, 60, 10 * 60 * 1000);
    if (!rateLimit.ok) {
      return NextResponse.json({ error: 'Too many completion requests' }, { status: 429 });
    }

    const json = await req.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid lesson stats payload' }, { status: 400 });
    }

    const { lessonId, wpm, rawWpm, accuracy, errors, duration, telemetry } = parsed.data;
    const userId = session.user.id;
    const passed = accuracy >= LESSON_PASS_ACCURACY;
    const newStars = accuracy >= 98 ? 3 : accuracy >= LESSON_PASS_ACCURACY ? 2 : 0;

    const existing = await prisma.userLessonProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
    });

    const isCompleted = Boolean(existing?.completed || passed);
    const bestWpm = Math.max(existing?.wpm ?? 0, wpm);
    const bestAccuracy = Math.max(existing?.accuracy ?? 0, accuracy);
    const bestStars = Math.max(existing?.stars ?? 0, newStars);

    await prisma.userLessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      update: {
        completed: isCompleted,
        stars: bestStars,
        wpm: bestWpm,
        accuracy: bestAccuracy,
        attempts: { increment: 1 },
        completedAt: passed ? new Date() : existing?.completedAt ?? null,
      },
      create: {
        userId,
        lessonId,
        completed: passed,
        stars: newStars,
        wpm,
        accuracy,
        attempts: 1,
        completedAt: passed ? new Date() : null,
      },
    });

    await prisma.practiceSession.create({
      data: {
        userId,
        type: 'LESSON',
        contentId: null,
        customContent: null,
        wpm,
        rawWpm,
        accuracy,
        consistency: accuracy,
        totalErrors: errors,
        correctedErrors: 0,
        uncorrectedErrors: errors,
        sessionDuration: duration / 1000,
        correctChars: Math.round((accuracy / 100) * (rawWpm * (duration / 60000) * 5)),
        incorrectChars: errors,
        typingTelemetry: telemetry ?? undefined,
      },
    });

    const today = new Date();
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    await prisma.dailyStat.upsert({
      where: { userId_date: { userId, date } },
      update: {
        lessonsCompleted: { increment: passed ? 1 : 0 },
        totalTimePracticed: { increment: duration / 1000 },
        practiceSessions: { increment: 1 },
        averageWpm: { increment: wpm },
        averageAccuracy: { increment: accuracy },
      },
      create: {
        userId,
        date,
        lessonsCompleted: passed ? 1 : 0,
        practiceSessions: 1,
        totalTimePracticed: duration / 1000,
        averageWpm: wpm,
        averageAccuracy: accuracy,
      },
    });

    const unlockedAchievements = await evaluateAndGrantBaseAchievements(userId, {
      wpm,
      accuracy,
      completedLesson: passed,
    });

    return NextResponse.json({
      message: passed
        ? 'Lesson mastered!'
        : `Accuracy ${accuracy}% is below ${LESSON_PASS_ACCURACY}%. Retry to unlock the next lesson.`,
      passed,
      requiredAccuracy: LESSON_PASS_ACCURACY,
      unlockedAchievements,
      stars: bestStars,
    });
  } catch (error) {
    console.error('[Lesson] Save failed:', error);
    return NextResponse.json({ error: 'Failed to save lesson stats' }, { status: 500 });
  }
}
