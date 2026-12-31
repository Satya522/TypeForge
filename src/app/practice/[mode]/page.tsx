import { getServerAuthSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import PracticeClient from './PracticeClient';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { CONTENT_LIBRARY } from '@/lib/practiceContent';
import { DEV_CONTENT } from '@/lib/practiceContentDev';
import { SPECIALIZED_CONTENT } from '@/lib/practiceContentSpecialized';
import { buildUniqueQueue, buildVariedTimedCorpus } from '@/lib/textPool';

export const dynamic = 'force-dynamic';

interface PracticePageProps {
  params: Promise<{ mode: string }>;
}

function getContentForMode(mode: string): string[] | null {
  return CONTENT_LIBRARY[mode] || DEV_CONTENT[mode] || SPECIALIZED_CONTENT[mode] || null;
}

const ZEN_POOLS: readonly (readonly string[])[] = [
  SPECIALIZED_CONTENT.story ?? [],
  SPECIALIZED_CONTENT.quotes ?? [],
  CONTENT_LIBRARY.sentences ?? [],
  CONTENT_LIBRARY.paragraphs ?? [],
];

const TIMED_POOLS: readonly (readonly string[])[] = [
  CONTENT_LIBRARY.paragraphs ?? [],
  CONTENT_LIBRARY.sentences ?? [],
  SPECIALIZED_CONTENT.story ?? [],
];

const modeMap: Record<string, { type: string; title: string; description: string; defaultText: string; timeLimitSeconds?: number }> = {
  words: { type: 'WORDS', title: 'Random Words', description: 'Random words practice', defaultText: 'the be to of and a in that have I it for not on with he as you do at' },
  sentences: { type: 'SENTENCE', title: 'Sentences', description: 'Sentence practice', defaultText: 'The quick brown fox jumps over the lazy dog. Practice makes perfect. Keep typing!' },
  paragraphs: { type: 'PARAGRAPH', title: 'Paragraphs', description: 'Paragraph practice', defaultText: 'Endurance is key. When you type for longer durations, you train your muscle memory to become resilient against physical fatigue and minor distractions.' },
  numbers: { type: 'NUMBER', title: 'Numbers', description: 'Numbers practice', defaultText: '482 103 592 748 290 846 195 932 674 105 832 940 371' },
  punctuation: { type: 'PUNCTUATION', title: 'Punctuation', description: 'Punctuation practice', defaultText: 'Wait, what? "I can\'t believe it!" You\'re telling me this: (A) true; or (B) false?' },
  code: { type: 'CODE', title: 'Code Mix', description: 'Mixed code practice', defaultText: 'function run() { return true; } const a = [1, 2];' },
  quotes: { type: 'QUOTE', title: 'Famous Quotes', description: 'Quotes practice', defaultText: '"I have not failed. I\'ve just found 10,000 ways that won\'t work." - Thomas A. Edison' },
  javascript: { type: 'CODE', title: 'JavaScript', description: 'JS syntax practice', defaultText: 'const fetchUser = async (id) => { const res = await api.get(`/users/${id}`); return res.data; };' },
  typescript: { type: 'CODE', title: 'TypeScript', description: 'TS interfaces and types', defaultText: 'interface User {\n  id: number;\n  name: string;\n}\nconst getUser = (id: number): User => ({ id, name: "Admin" });' },
  react: { type: 'CODE', title: 'React JSX', description: 'React components practice', defaultText: 'import React, { useState } from "react";\n\nexport const Counter = () => {\n  const [count, setCount] = useState(0);\n  return <button onClick={() => setCount(count + 1)}>{count}</button>;\n};' },
  python: { type: 'CODE', title: 'Python', description: 'Python syntax practice', defaultText: 'def calculate_sum(a, b):\n    return a + b\n\nif __name__ == "__main__":\n    print("Hello")' },
  'html-css': { type: 'CODE', title: 'HTML & CSS', description: 'Web Dev practice', defaultText: '<div class="container">\n  <h1>Title</h1>\n</div>\n\n.container {\n  display: flex;\n}' },
  sql: { type: 'CODE', title: 'SQL Queries', description: 'Database query practice', defaultText: 'SELECT id, first_name, last_name, email FROM users WHERE status = "active" ORDER BY created_at DESC LIMIT 50;' },
  cpp: { type: 'CODE', title: 'C++', description: 'C++ algorithms practice', defaultText: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello World!";\n    return 0;\n}' },
  java: { type: 'CODE', title: 'Java', description: 'Java classes practice', defaultText: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello World");\n    }\n}' },
  rust: { type: 'CODE', title: 'Rust', description: 'Rust syntax and lifetimes', defaultText: 'fn main() {\n    let message = String::from("Hello");\n    println!("{}", message);\n}' },
  go: { type: 'CODE', title: 'Go', description: 'Go routines and syntax', defaultText: 'package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello")\n}' },
  bash: { type: 'CODE', title: 'Bash Script', description: 'Terminal commands practice', defaultText: '#!/bin/bash\necho "Starting build..."\nnpm i && npm run build\necho "Done!"' },
  numpad: { type: 'NUMBER', title: 'Numpad Mastery', description: 'Numpad heavy practice', defaultText: '456 789 123 000 741 852 963 159 357 555 456' },
  'home-row': { type: 'WORDS', title: 'Home Row', description: 'ASDF JKL; practice', defaultText: 'asdf jkl; asdf jkl; a s d f j k l ; sad glad flask fall glass salad dad dash flash' },
  'top-row': { type: 'WORDS', title: 'Top Row', description: 'QWERTYUIOP practice', defaultText: 'qwerty uiop qwer tyui opqr tyuo piou peer tree pure out put quit quiet required report router rope' },
  'bottom-row': { type: 'WORDS', title: 'Bottom Row', description: 'ZXCVBNM practice', defaultText: 'zxcv bnm zxc vbn mzx cvb nmv cbx zmcb cbz nmb cvz bnm comma period moon zoom xeno cvcx bnvz' },
  'left-hand': { type: 'WORDS', title: 'Left Hand Only', description: 'QWERT ASDFG ZXCVB', defaultText: 'qwert asdfg zxcvb qwas zx er df cv few sad case water great exact fast vast west' },
  'right-hand': { type: 'WORDS', title: 'Right Hand Only', description: 'YUIOP HJKL NM', defaultText: 'yuiop hjkl nm yuhj inmk oplk jump hoop look monk plin plnk poly up in on no him nip mop poly link' },
  zen: { type: 'TEXT', title: 'Zen Mode', description: 'Infinite distraction-free word stream', defaultText: 'Breathe in, breathe out. Keep your fingers loose and let your mind wander across the keys without worrying about the clock.' },
  'time-15': { type: 'PARAGRAPH', title: '15s Sprint', description: 'Type as fast as you can for 15 seconds.', timeLimitSeconds: 15, defaultText: 'Consistent focus turns short sprints into clean muscle memory.' },
  'time-30': { type: 'PARAGRAPH', title: '30s Sprint', description: 'Type as fast as you can for 30 seconds.', timeLimitSeconds: 30, defaultText: 'Keep your cadence calm and let clean accuracy drive top speed.' },
  'time-60': { type: 'PARAGRAPH', title: '60s Test', description: '1 minute typing test.', timeLimitSeconds: 60, defaultText: 'Endurance and relaxed finger travel sustain high WPM across full minutes.' },
  'time-300': { type: 'PARAGRAPH', title: '5m Marathon', description: '5 minute typing endurance test.', timeLimitSeconds: 300, defaultText: 'Steady breathing and consistent finger rhythm beat rushed bursts over five minutes.' },
  story: { type: 'TEXT', title: 'English Story', description: 'Type a short story.', defaultText: 'Once upon a time in a distant land, there was a small village nested between two mountains.' },
  scientific: { type: 'WORDS', title: 'Scientific Terms', description: 'Biology, chemistry, and physics', defaultText: 'photosynthesis mitochondria electromagnetism thermodynamics relativity particle organic genome celestial galaxy gravity quantum nucleus cell theory hypothesis' },
  medical: { type: 'WORDS', title: 'Medical Terms', description: 'Anatomy and medical vocabulary', defaultText: 'cardiovascular neurological respiratory antibiotics intravenous surgery anesthesia plasma pathogen symptom diagnostic orthopedic pediatric' },
  legal: { type: 'WORDS', title: 'Legal Terms', description: 'Law and legal vocabulary', defaultText: 'jurisdiction affidavit deposition litigation subpoena liability defendant plaintiff testimony verdict arbitration precedent constitutional' },
  dictionary: { type: 'WORDS', title: 'Dictionary Definitions', description: 'Vocabulary Builder', defaultText: 'Ebullient: cheerful and full of energy. Fastidious: very attentive to and concerned about accuracy and detail. Ineffable: too great or extreme to be expressed or described in words.' },
};

function buildModeDeck(mode: string, dbItems: string[], defaultText: string): string[] {
  if (mode === 'zen') {
    return Array.from({ length: 8 }, () => buildVariedTimedCorpus(ZEN_POOLS, 90));
  }
  if (mode === 'time-15') {
    return Array.from({ length: 8 }, () => buildVariedTimedCorpus(TIMED_POOLS, 85));
  }
  if (mode === 'time-30') {
    return Array.from({ length: 8 }, () => buildVariedTimedCorpus(TIMED_POOLS, 150));
  }
  if (mode === 'time-60') {
    return Array.from({ length: 8 }, () => buildVariedTimedCorpus(TIMED_POOLS, 260));
  }
  if (mode === 'time-300') {
    return Array.from({ length: 6 }, () => buildVariedTimedCorpus(TIMED_POOLS, 680));
  }

  const staticPool = getContentForMode(mode) ?? [];
  const merged = Array.from(
    new Set([...staticPool, ...dbItems].map((s) => s.trim()).filter(Boolean))
  );
  if (merged.length === 0) return [defaultText];
  return buildUniqueQueue(merged, Math.min(24, merged.length));
}

export async function generateMetadata({ params }: PracticePageProps): Promise<Metadata> {
  const { mode } = await params;
  const config = modeMap[mode];
  return {
    title: config ? `${config.title} Practice` : 'Practice Mode',
    description: config?.description || 'Interactive typing practice drill on TypeForge.',
  };
}

export default async function PracticeModePage({ params }: PracticePageProps) {
  const { mode } = await params;
  const session = await getServerAuthSession();
  const modeConfig = modeMap[mode];
  if (!modeConfig) notFound();

  const [contents, userSettings, bestStats, streakRow, lessonXp] = await Promise.all([
    prisma.practiceContent.findMany({
      where: { type: modeConfig.type as any },
      orderBy: { createdAt: 'asc' },
      take: 25,
      select: { content: true },
    }),
    session?.user?.id
      ? prisma.userSettings.findUnique({
          where: { userId: session.user.id },
          select: { language: true },
        })
      : Promise.resolve(null),
    session?.user?.id
      ? prisma.practiceSession.aggregate({
          where: { userId: session.user.id },
          _max: { wpm: true, accuracy: true },
          _count: { id: true },
        })
      : Promise.resolve(null),
    session?.user?.id
      ? prisma.streakTracking.findUnique({
          where: { userId: session.user.id },
          select: { currentStreak: true },
        })
      : Promise.resolve(null),
    session?.user?.id
      ? prisma.userLessonProgress.findMany({
          where: { userId: session.user.id, completed: true },
          select: { lesson: { select: { xpReward: true } } },
        })
      : Promise.resolve([]),
  ]);

  const passageDeck = buildModeDeck(
    mode,
    contents.map((c) => c.content),
    modeConfig.defaultText
  );

  const initialPb = {
    wpm: Math.round(bestStats?._max?.wpm ?? 0),
    accuracy: Math.round(bestStats?._max?.accuracy ?? 0),
  };
  const initialStreak = streakRow?.currentStreak ?? 0;
  const initialXp =
    lessonXp.reduce((sum, r) => sum + (r.lesson?.xpReward ?? 0), 0) +
    (bestStats?._count?.id ?? 0) * 45;

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#02050b] font-sans lg:h-[100dvh] lg:overflow-hidden">
      <div className="mx-auto flex min-h-0 w-full max-w-[1600px] flex-1 flex-col px-4 pb-3 pt-4 sm:px-8 xl:px-12">
        <PracticeClient
          text={passageDeck[0]}
          passageDeck={passageDeck}
          mode={mode}
          title={modeConfig.title}
          description={modeConfig.description}
          timeLimitSeconds={modeConfig.timeLimitSeconds}
          initialLanguage={userSettings?.language}
          initialPb={initialPb}
          initialStreak={initialStreak}
          initialXp={initialXp}
        />
      </div>
    </div>
  );
}
