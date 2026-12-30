import { NextRequest, NextResponse } from 'next/server';
import { getServerAuthSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { parseTypingTelemetry } from '@/lib/typingTelemetry';
import {
  extractTopWeakKeysFromTelemetry,
  generateWeakKeyRecoveryDrill,
  normalizeFocusKeys,
} from '@/lib/weakKeyDrills';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const keysParam = url.searchParams.get('keys');
    const variant = Number(url.searchParams.get('v') || '0') || 0;

    const customKeys = keysParam ? normalizeFocusKeys(keysParam.split(',')) : [];
    const session = await getServerAuthSession();

    let detectedCandidates: ReturnType<typeof extractTopWeakKeysFromTelemetry> = [];
    if (session?.user?.id) {
      const recentSessions = await prisma.practiceSession.findMany({
        where: { userId: session.user.id },
        orderBy: { sessionDate: 'desc' },
        take: 30,
        select: { typingTelemetry: true },
      });

      const payloads = recentSessions.map((s) => parseTypingTelemetry(s.typingTelemetry));
      detectedCandidates = extractTopWeakKeysFromTelemetry(payloads, 5);
    }

    const activeKeys =
      customKeys.length > 0
        ? customKeys
        : detectedCandidates.length > 0
          ? detectedCandidates.map((c) => c.key)
          : ['x', 'q', 'z', 'p', ';'];

    const source =
      customKeys.length > 0
        ? 'custom'
        : detectedCandidates.length > 0
          ? 'telemetry'
          : 'default';

    const { keys, drillText } = generateWeakKeyRecoveryDrill(activeKeys, variant);

    return NextResponse.json({
      authenticated: Boolean(session?.user?.id),
      source,
      keys,
      candidates: detectedCandidates,
      drillText,
    });
  } catch (error) {
    console.error('[WeakKeys] Failed:', error);
    return NextResponse.json({ error: 'Failed to build weak-key drill' }, { status: 500 });
  }
}
