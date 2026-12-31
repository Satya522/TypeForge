import prisma from '@/lib/prisma';

const BASE_ACHIEVEMENT_KEYS = ['first-lesson', '50-wpm', '95-accuracy'] as const;

export async function evaluateAndGrantBaseAchievements(
  userId: string,
  stats: { wpm: number; accuracy: number; completedLesson?: boolean }
): Promise<string[]> {
  try {
    const eligibleKeys: string[] = [];
    if (stats.completedLesson) eligibleKeys.push('first-lesson');
    if (stats.wpm >= 50) eligibleKeys.push('50-wpm');
    if (stats.accuracy >= 95) eligibleKeys.push('95-accuracy');

    if (eligibleKeys.length === 0) return [];

    const achievements = await prisma.achievement.findMany({
      where: { slug: { in: [...BASE_ACHIEVEMENT_KEYS].filter((k) => eligibleKeys.includes(k)) } },
      select: { id: true, slug: true, name: true },
    });

    if (achievements.length === 0) return [];

    const existing = await prisma.userAchievement.findMany({
      where: {
        userId,
        achievementId: { in: achievements.map((a) => a.id) },
      },
      select: { achievementId: true },
    });

    const ownedIds = new Set(existing.map((e) => e.achievementId));
    const toGrant = achievements.filter((a) => !ownedIds.has(a.id));
    if (toGrant.length === 0) return [];

    await prisma.userAchievement.createMany({
      data: toGrant.map((a) => ({ userId, achievementId: a.id })),
      skipDuplicates: true,
    });

    return toGrant.map((a) => a.name);
  } catch (err) {
    console.error('[Achievements] Grant failed:', err);
    return [];
  }
}
