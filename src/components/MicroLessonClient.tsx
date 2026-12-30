"use client";

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useTypingEngine } from '@/hooks/useTypingEngine';
import TypingArea from '@/components/TypingArea';
import SessionMetrics from '@/components/SessionMetrics';
import VirtualKeyboard from '@/components/VirtualKeyboard';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { mergeTypingTelemetryPayloads, type TypingTelemetryPayload } from '@/lib/typingTelemetry';
import { LESSON_PASS_ACCURACY } from '@/lib/curriculum';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Keyboard, RotateCcw, ShieldAlert, Star } from 'lucide-react';

interface MicroLessonClientProps {
  blocks: { id: string; content: string }[];
  lessonId: string;
  xpReward: number;
  pathSlug?: string;
  nextLesson?: { slug: string; title: string } | null;
}

interface LessonSummary {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  errors: number;
  passed: boolean;
  stars: number;
  guest?: boolean;
}

export default function MicroLessonClient({
  blocks,
  lessonId,
  xpReward,
  pathSlug,
  nextLesson,
}: MicroLessonClientProps) {
  const [blockIndex, setBlockIndex] = useState(0);
  const [showKeyboard, setShowKeyboard] = useState(true);
  const [summary, setSummary] = useState<LessonSummary | null>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  const current = blocks[blockIndex] ?? { id: 'fallback', content: 'f d s a j k l ;' };
  const {
    finished,
    typed,
    currentIndex,
    errors,
    wpm,
    rawWpm,
    accuracy,
    progress,
    handleKey,
    restart,
    elapsedMs,
    correctChars,
    typedChars,
    getTelemetrySnapshot,
  } = useTypingEngine(current.content);

  const aggRef = useRef({
    correct: 0,
    typed: 0,
    errors: 0,
    time: 0,
  });
  const telemetryBlocksRef = useRef<TypingTelemetryPayload[]>([]);
  const handledFinishRef = useRef<string | null>(null);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if (summary) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.activeElement === mobileInputRef.current) return;
      if (e.key === ' ' || e.key === 'Backspace' || e.key.length === 1) {
        if (e.key === ' ') e.preventDefault();
        handleKey(e.key);
      }
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [handleKey, summary]);

  useEffect(() => {
    const finishToken = `${lessonId}:${blockIndex}:${finished ? 'done' : 'idle'}`;
    if (!finished || handledFinishRef.current === finishToken) {
      return;
    }
    handledFinishRef.current = finishToken;

    const currentTelemetry = getTelemetrySnapshot();
    if (currentTelemetry) {
      telemetryBlocksRef.current.push(currentTelemetry);
    }

    const nextCorrect = aggRef.current.correct + correctChars;
    const nextTyped = aggRef.current.typed + typedChars;
    const nextErrors = aggRef.current.errors + errors;
    const nextTime = aggRef.current.time + elapsedMs;

    aggRef.current = {
      correct: nextCorrect,
      typed: nextTyped,
      errors: nextErrors,
      time: nextTime,
    };

    if (blockIndex < blocks.length - 1) {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = setTimeout(() => {
        setBlockIndex((idx) => idx + 1);
      }, 350);
    } else {
      const safeMinutes = Math.max(nextTime / 60000, 0.01);
      const totalWpm = Math.round((nextCorrect / 5) / safeMinutes);
      const totalRaw = Math.round((nextTyped / 5) / safeMinutes);
      const totalAcc = nextTyped === 0 ? 100 : Math.round((nextCorrect / nextTyped) * 100);
      const passed = totalAcc >= LESSON_PASS_ACCURACY;
      const stars = totalAcc >= 98 ? 3 : passed ? 2 : 0;

      const saveResult = async () => {
        try {
          const res = await fetch('/api/lesson/complete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              lessonId,
              wpm: totalWpm,
              rawWpm: totalRaw,
              accuracy: totalAcc,
              errors: nextErrors,
              duration: Math.max(1000, nextTime),
              telemetry: mergeTypingTelemetryPayloads(telemetryBlocksRef.current),
            }),
          });
          const data = await res.json();
          if (res.status === 401) {
            setSummary({ wpm: totalWpm, rawWpm: totalRaw, accuracy: totalAcc, errors: nextErrors, passed, stars, guest: true });
            if (passed) {
              toast.info(`Lesson passed (${totalAcc}%)! Sign in to save +${xpReward} XP.`);
            } else {
              toast.info(`Accuracy ${totalAcc}% — hit ${LESSON_PASS_ACCURACY}%+ to unlock next.`);
            }
          } else if (!res.ok) {
            setSummary({ wpm: totalWpm, rawWpm: totalRaw, accuracy: totalAcc, errors: nextErrors, passed, stars });
            toast.error(data.error || 'Failed to save result');
          } else {
            setSummary({ wpm: totalWpm, rawWpm: totalRaw, accuracy: totalAcc, errors: nextErrors, passed, stars });
            if (passed) {
              toast.success(`Lesson mastered! +${xpReward} XP`);
            } else {
              toast.warning(`Accuracy ${totalAcc}% — reach ${LESSON_PASS_ACCURACY}%+ to unlock the next lesson.`);
            }
          }
        } catch (err) {
          console.error(err);
          setSummary({ wpm: totalWpm, rawWpm: totalRaw, accuracy: totalAcc, errors: nextErrors, passed, stars });
          toast.error('Network error while saving stats');
        }
      };
      saveResult();
    }
  }, [
    finished,
    getTelemetrySnapshot,
    correctChars,
    typedChars,
    errors,
    elapsedMs,
    blockIndex,
    blocks.length,
    lessonId,
    xpReward,
  ]);

  useEffect(() => {
    restart();
    handledFinishRef.current = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [blockIndex, restart]);

  useEffect(() => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    telemetryBlocksRef.current = [];
    handledFinishRef.current = null;
    aggRef.current = { correct: 0, typed: 0, errors: 0, time: 0 };
    setSummary(null);
    setBlockIndex(0);
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, [lessonId]);

  const handleRestartFullLesson = () => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    telemetryBlocksRef.current = [];
    handledFinishRef.current = null;
    aggRef.current = { correct: 0, typed: 0, errors: 0, time: 0 };
    setSummary(null);
    setBlockIndex(0);
    restart();
  };

  const overallProgress = (blockIndex / blocks.length) * 100 + progress / blocks.length;
  const targetChar = !finished && currentIndex < current.content.length ? current.content[currentIndex] : '';
  const lastTypedChar = typed.length > 0 ? typed[typed.length - 1] : null;
  const lastExpectedChar = typed.length > 0 ? current.content[typed.length - 1] : null;
  const lastStatus: 'idle' | 'correct' | 'wrong' = !lastTypedChar
    ? 'idle'
    : lastTypedChar === lastExpectedChar
      ? 'correct'
      : 'wrong';

  if (summary) {
    return (
      <div className="space-y-6 rounded-2xl border border-white/[0.1] bg-[#060b16] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-6">
          <div className="flex items-start gap-3">
            {summary.passed ? (
              <CheckCircle2 className="mt-0.5 h-8 w-8 shrink-0 text-[#00d4b8]" />
            ) : (
              <ShieldAlert className="mt-0.5 h-8 w-8 shrink-0 text-amber-400" />
            )}
            <div>
              <p className={`font-code text-xs uppercase tracking-[0.2em] ${summary.passed ? 'text-[#00d4b8]' : 'text-amber-300'}`}>
                {summary.passed ? 'Mastery Gate Cleared' : `Accuracy Below ${LESSON_PASS_ACCURACY}% Gate`}
              </p>
              <h2 className="mt-1 text-2xl font-bold text-white">
                {summary.passed ? 'Lesson Completed!' : 'Almost There — Try Again'}
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                {summary.passed
                  ? summary.guest
                    ? `You scored ${summary.accuracy}% accuracy. Sign in to claim +${xpReward} XP and record progression.`
                    : `Precision target met (${summary.accuracy}%). +${xpReward} XP earned and next lesson unlocked.`
                  : `You finished with ${summary.accuracy}% accuracy. Hit ${LESSON_PASS_ACCURACY}%+ accuracy to build clean muscle memory and unlock the next lesson.`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`h-4 w-4 ${s <= summary.stars ? 'fill-[#ffcf4a] text-[#ffcf4a]' : 'text-slate-700'}`}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl border border-white/[0.08] bg-[#030711] p-4">
            <p className="font-code text-[10px] uppercase tracking-widest text-slate-400">Avg WPM</p>
            <p className="mt-1 font-code text-2xl font-bold text-[#4f8dfd]">{summary.wpm}</p>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#030711] p-4">
            <p className="font-code text-[10px] uppercase tracking-widest text-slate-400">Accuracy</p>
            <p className={`mt-1 font-code text-2xl font-bold ${summary.passed ? 'text-[#00d4b8]' : 'text-amber-400'}`}>
              {summary.accuracy}%
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#030711] p-4">
            <p className="font-code text-[10px] uppercase tracking-widest text-slate-400">Errors</p>
            <p className="mt-1 font-code text-2xl font-bold text-slate-200">{summary.errors}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button variant={summary.passed ? 'secondary' : 'primary'} onClick={handleRestartFullLesson}>
            <RotateCcw className="mr-2 h-4 w-4" />
            {summary.passed ? 'Replay Lesson' : 'Retry Lesson for 95%+'}
          </Button>
          {summary.passed && nextLesson && (
            <Link
              href={`/lesson/${nextLesson.slug}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#4f8dfd] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3b7ef6]"
            >
              Next: {nextLesson.title}
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          {summary.passed && !nextLesson && pathSlug && (
            <Link
              href={`/learn/${pathSlug}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#00d4b8] px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-[#00bfa5]"
            >
              Path Complete · View All Lessons
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <input
        ref={mobileInputRef}
        aria-label="Lesson touch keyboard input"
        value=""
        onChange={(e) => {
          const val = e.target.value;
          if (!val) return;
          handleKey(val[val.length - 1]);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Backspace') {
            e.preventDefault();
            handleKey('Backspace');
          }
        }}
        className="pointer-events-none fixed left-0 top-0 -z-50 h-px w-px opacity-0"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <div className="flex items-center gap-3">
          <span className="font-code uppercase tracking-wider text-slate-300">
            Section {blockIndex + 1} of {blocks.length}
          </span>
          <span className="rounded-full border border-[#00d4b8]/25 bg-[#00d4b8]/10 px-2.5 py-0.5 font-code text-[10px] text-[#00d4b8]">
            Pass Gate: {LESSON_PASS_ACCURACY}%+ Acc
          </span>
        </div>
        <span className="font-code text-slate-300">{overallProgress.toFixed(0)}%</span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className="h-full bg-gradient-to-r from-[#4f8dfd] to-[#00d4b8] transition-all duration-200"
          style={{ width: `${overallProgress}%` }}
        />
      </div>

      <div
        onClick={() => mobileInputRef.current?.focus()}
        className="min-h-[8rem] cursor-text rounded-2xl border border-white/[0.1] bg-[#060b16] p-5"
      >
        <TypingArea text={current.content} typed={typed} currentIndex={currentIndex} finished={finished} />
      </div>

      <SessionMetrics
        wpm={wpm}
        rawWpm={rawWpm}
        accuracy={accuracy}
        progress={progress}
        elapsedMs={elapsedMs}
      />

      {showKeyboard && (
        <div className="hidden rounded-2xl border border-white/[0.07] bg-[#040812] p-3 md:block">
          <VirtualKeyboard
            targetChar={targetChar}
            lastStatus={lastStatus}
            lastTypedChar={lastTypedChar}
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={restart}>
          Restart Section
        </Button>
        <Button variant="secondary" onClick={handleRestartFullLesson}>
          Restart Lesson
        </Button>
        <Button
          variant="secondary"
          className="hidden md:inline-flex"
          onClick={() => setShowKeyboard((prev) => !prev)}
        >
          {showKeyboard ? <EyeOff className="mr-2 h-4 w-4" /> : <Eye className="mr-2 h-4 w-4" />}
          {showKeyboard ? 'Hide Finger Guide' : 'Show Finger Guide'}
        </Button>
        <Button
          variant="secondary"
          className="md:hidden"
          onClick={() => mobileInputRef.current?.focus()}
        >
          <Keyboard className="mr-2 h-4 w-4" />
          Open Keyboard
        </Button>
      </div>
    </div>
  );
}
