import { getServerAuthSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Footer from '@/components/Footer';
import WeakKeysClient from './WeakKeysClient';
import { parseTypingTelemetry } from '@/lib/typingTelemetry';
import {
  extractTopWeakKeysFromTelemetry,
  generateWeakKeyRecoveryDrill,
  normalizeFocusKeys,
} from '@/lib/weakKeyDrills';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Weak-Key Recovery Warmup',
  description: 'Auto-generated targeted typing drills built from your slowest and highest-error keys.',
};

export const dynamic = 'force-dynamic';

interface WeakKeysPageProps {
  searchParams?: Promise<{ keys?: string }>;
}

export default async function WeakKeysPage({ searchParams }: WeakKeysPageProps) {
  const params = searchParams ? await searchParams : {};
  const customKeys = params?.keys ? normalizeFocusKeys(params.keys.split(',')) : [];
  const session = await getServerAuthSession();

  let candidates: ReturnType<typeof extractTopWeakKeysFromTelemetry> = [];
  if (session?.user?.id) {
    const recentSessions = await prisma.practiceSession.findMany({
      where: { userId: session.user.id },
      orderBy: { sessionDate: 'desc' },
      take: 30,
      select: { typingTelemetry: true },
    });
    const payloads = recentSessions.map((s) => parseTypingTelemetry(s.typingTelemetry));
    candidates = extractTopWeakKeysFromTelemetry(payloads, 5);
  }

  const initialKeys =
    customKeys.length > 0
      ? customKeys
      : candidates.length > 0
        ? candidates.map((c) => c.key)
        : ['x', 'q', 'z', 'p', ';'];

  const source: 'telemetry' | 'custom' | 'default' =
    customKeys.length > 0
      ? 'custom'
      : candidates.length > 0
        ? 'telemetry'
        : 'default';

  const { keys, drillText } = generateWeakKeyRecoveryDrill(initialKeys, 0);

  return (
    <div
      style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
      className="flex min-h-screen flex-col bg-[#02050b] text-slate-100"
    >
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-16 pt-28 sm:px-6">
        <div className="mb-8 border-b border-white/[0.08] pb-6">
          <p className="font-code text-xs uppercase tracking-[0.2em] text-[#00d4b8]">
            Adaptive Loop · Finger Recovery
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Weak-Key Auto Warmup
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Targets your highest-error and slowest transition keys with isolation patterns, real vocabulary, and rhythmic cadence drills.
          </p>
        </div>

        <WeakKeysClient
          initialKeys={keys}
          initialDrillText={drillText}
          source={source}
          candidates={candidates}
          authenticated={Boolean(session?.user?.id)}
        />
      </main>
      <Footer />
    </div>
  );
}
