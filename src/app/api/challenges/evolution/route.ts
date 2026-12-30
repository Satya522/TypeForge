import { NextRequest, NextResponse } from 'next/server';
import { getServerAuthSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { z } from 'zod';

const EVOLUTION_SKILL_META: Record<string, { name: string; description: string; xpReward: number }> = {
  parallel_processing: {
    name: 'Parallel Processing',
    description: 'Mastered 15-thread multitasking in the Evolution Realm with >=97% accuracy.',
    xpReward: 500,
  },
  devour_engine: {
    name: 'Devour Engine',
    description: 'Consumed decaying entropy streams in Evolution Realm with >=97% accuracy.',
    xpReward: 800,
  },
  infinite_recall: {
    name: 'Infinite Recall',
    description: 'Cleared blind neural recall sequences in Evolution Realm with >=97% accuracy.',
    xpReward: 1000,
  },
  phantom_reflex: {
    name: 'Phantom Reflex',
    description: 'Cleared sub-second flash burst triggers in Evolution Realm with >=97% accuracy.',
    xpReward: 700,
  },
  chaos_sync: {
    name: 'Chaos Sync',
    description: 'Maintained calm precision through chaos distortion in Evolution Realm.',
    xpReward: 1500,
  },
  hyper_focus: {
    name: 'Hyper Focus Core',
    description: 'Conquered Zero Tolerance endurance in Evolution Realm without breaking focus.',
    xpReward: 900,
  },
  code_assimilation: {
    name: 'Code Assimilation',
    description: 'Assimilated multi-language developer syntax in Evolution Realm at >=97% accuracy.',
    xpReward: 400,
  },
  flow_state: {
    name: 'Flow State',
    description: 'Maintained unbroken rhythmic velocity in Evolution Realm at >=97% accuracy.',
    xpReward: 800,
  },
  precision_dominion: {
    name: 'Precision Dominion',
    description: 'Commanded dense symbol clusters in Evolution Realm at >=97% accuracy.',
    xpReward: 2000,
  },
  keyboard_instinct: {
    name: 'Keyboard Instinct',
    description: 'Conquered Blind Protocol in Evolution Realm using pure touch instinct.',
    xpReward: 5000,
  },
};

const postSchema = z.object({
  skillId: z.string().min(1),
  accuracy: z.number().min(0).max(100),
  mistakes: z.number().int().min(0).max(10000).optional(),
  totalChars: z.number().int().min(1).max(100000).optional(),
});

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getServerAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ authenticated: false, masteredSkillIds: [] });
    }

    const unlocked = await prisma.userAchievement.findMany({
      where: {
        userId: session.user.id,
        achievement: {
          slug: { startsWith: 'evolution-' },
        },
      },
      include: {
        achievement: { select: { slug: true, name: true, xpReward: true } },
      },
    });

    const masteredSkillIds = unlocked.map((u) => u.achievement.slug.replace(/^evolution-/, ''));

    return NextResponse.json({
      authenticated: true,
      masteredSkillIds,
    });
  } catch (error) {
    console.error('[Evolution GET] Failed:', error);
    return NextResponse.json({ authenticated: false, masteredSkillIds: [] });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const json = await req.json();
    const parsed = postSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid evolution claim payload' }, { status: 400 });
    }

    const { skillId, accuracy } = parsed.data;
    const meta = EVOLUTION_SKILL_META[skillId];
    if (!meta) {
      return NextResponse.json({ error: 'Unknown evolution skill' }, { status: 404 });
    }

    if (accuracy < 97) {
      return NextResponse.json(
        { error: 'Evolution skills require at least 97% global accuracy.' },
        { status: 400 }
      );
    }

    const slug = `evolution-${skillId}`;
    const achievement = await prisma.achievement.upsert({
      where: { slug },
      update: {
        name: meta.name,
        description: meta.description,
        xpReward: meta.xpReward,
      },
      create: {
        slug,
        name: meta.name,
        description: meta.description,
        xpReward: meta.xpReward,
      },
    });

    const existing = await prisma.userAchievement.findUnique({
      where: {
        userId_achievementId: {
          userId: session.user.id,
          achievementId: achievement.id,
        },
      },
    });

    if (!existing) {
      await prisma.userAchievement.create({
        data: {
          userId: session.user.id,
          achievementId: achievement.id,
        },
      });
    }

    return NextResponse.json({
      saved: true,
      alreadyMastered: Boolean(existing),
      skillId,
      name: achievement.name,
      xpReward: achievement.xpReward,
    });
  } catch (error) {
    console.error('[Evolution POST] Failed:', error);
    return NextResponse.json({ error: 'Failed to record evolution mastery' }, { status: 500 });
  }
}
