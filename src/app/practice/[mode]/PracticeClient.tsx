"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import SessionResults from '@/components/SessionResults';
import TypingArea from '@/components/TypingArea';
import { useTypingEngine } from '@/hooks/useTypingEngine';
import VirtualKeyboard from '@/components/VirtualKeyboard';
import { RotateCcw, ChevronDown, ArrowLeft, Flag, SkipForward, Keyboard } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import {
  SUPPORTED_LANGUAGES,
  normalizeLanguageCode,
  type SupportedLanguageCode,
} from '@/lib/languages';
import { buildVariedTimedCorpus, LOCALIZED_PRACTICE_PASSAGES, shuffleArray } from '@/lib/textPool';

type PracticeClientProps = {
  text: string;
  passageDeck?: string[];
  mode: string;
  title: string;
  description: string;
  timeLimitSeconds?: number;
  initialLanguage?: string | null;
  initialPb?: { wpm: number; accuracy: number };
  initialStreak?: number;
  initialXp?: number;
};

export default function PracticeClient({
  text,
  passageDeck,
  mode,
  title,
  description,
  timeLimitSeconds,
  initialLanguage,
  initialPb = { wpm: 0, accuracy: 0 },
  initialStreak = 0,
  initialXp = 0,
}: PracticeClientProps) {
  const router = useRouter();
  const isZen = mode === 'zen';
  const [selectedFont, setSelectedFont] = useState('code');
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguageCode>(
    normalizeLanguageCode(initialLanguage)
  );
  const deck = useMemo(
    () => (passageDeck && passageDeck.length > 0 ? passageDeck : [text]),
    [passageDeck, text]
  );
  const [deckIndex, setDeckIndex] = useState(0);
  const [activeText, setActiveText] = useState(text);
  const [pb, setPb] = useState(initialPb);
  const [newPb, setNewPb] = useState({ wpm: false, accuracy: false });

  const mobileInputRef = useRef<HTMLInputElement>(null);
  const tabArmedRef = useRef<number>(0);

  const {
    started,
    finished,
    typed,
    currentIndex,
    errors,
    wpm,
    rawWpm,
    wpmHistory,
    accuracy,
    progress,
    timeLeft,
    handleKey,
    restart,
    finishNow,
    elapsedMs,
    getTelemetrySnapshot,
  } = useTypingEngine(activeText, timeLimitSeconds ? timeLimitSeconds * 1000 : undefined);

  useEffect(() => {
    setActiveText(text);
    setDeckIndex(0);
  }, [text]);

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem('preferredLang');
    if (storedLanguage) {
      const normalized = normalizeLanguageCode(storedLanguage);
      setSelectedLanguage(normalized);
      if (normalized !== 'en') {
        const pool = LOCALIZED_PRACTICE_PASSAGES[normalized];
        if (pool?.length) {
          setActiveText(
            timeLimitSeconds || isZen
              ? buildVariedTimedCorpus([pool], timeLimitSeconds ? Math.max(85, timeLimitSeconds * 3) : 90)
              : shuffleArray(pool)[0]
          );
        }
      }
    }
  }, [isZen, timeLimitSeconds]);

  // Infinite stream in Zen mode: seamlessly append fresh passages as user approaches the buffer end
  useEffect(() => {
    if (!isZen || finished) return;
    if (activeText.length - currentIndex < 65) {
      const nextChunk =
        selectedLanguage !== 'en'
          ? buildVariedTimedCorpus([LOCALIZED_PRACTICE_PASSAGES[selectedLanguage]], 65)
          : deck[(deckIndex + Math.floor(activeText.length / 200)) % deck.length] ?? text;
      setActiveText((prev) => `${prev} ${nextChunk}`);
    }
  }, [activeText.length, currentIndex, deck, deckIndex, finished, isZen, selectedLanguage, text]);

  const loadPassageAt = useCallback(
    (nextIdx: number, langCode: SupportedLanguageCode = selectedLanguage) => {
      if (langCode !== 'en') {
        const pool = LOCALIZED_PRACTICE_PASSAGES[langCode];
        const nextText =
          timeLimitSeconds || isZen
            ? buildVariedTimedCorpus([pool], timeLimitSeconds ? Math.max(85, timeLimitSeconds * 3) : 90)
            : pool[nextIdx % pool.length];
        setActiveText(nextText);
      } else {
        setActiveText(deck[nextIdx % deck.length]);
      }
      setNewPb({ wpm: false, accuracy: false });
      restart();
    },
    [deck, isZen, restart, selectedLanguage, timeLimitSeconds]
  );

  const handleNextPrompt = useCallback(() => {
    const nextIdx = (deckIndex + 1) % Math.max(1, deck.length);
    setDeckIndex(nextIdx);
    loadPassageAt(nextIdx);
  }, [deck.length, deckIndex, loadPassageAt]);

  const handleLanguageChange = (value: string) => {
    const nextLanguage = normalizeLanguageCode(value);
    setSelectedLanguage(nextLanguage);
    window.localStorage.setItem('preferredLang', nextLanguage);
    loadPassageAt(deckIndex, nextLanguage);
  };

  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const activeEl = document.activeElement;
      if (activeEl === mobileInputRef.current) return;
      if (activeEl instanceof HTMLElement && activeEl.closest('select, input, textarea')) {
        return;
      }

      // Support Tab -> Enter quick restart
      if (event.key === 'Tab') {
        event.preventDefault();
        tabArmedRef.current = Date.now();
        return;
      }
      if (event.key === 'Enter' && Date.now() - tabArmedRef.current < 1200) {
        event.preventDefault();
        tabArmedRef.current = 0;
        restart();
        return;
      }

      if (event.key.length === 1 || event.key === 'Backspace' || event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        handleKey(event.key);
      }
    };

    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [handleKey, restart]);

  useEffect(() => {
    if (!finished) return;

    const saveResult = async () => {
      try {
        const res = await fetch('/api/practice/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode,
            wpm,
            rawWpm,
            accuracy,
            errors,
            duration: Math.max(1000, elapsedMs),
            telemetry: getTelemetrySnapshot(),
          }),
        });
        const data = await res.json();

        if (res.status === 401) {
          toast.info('Session complete! Sign in to save WPM & XP.');
          return;
        }
        if (!res.ok) {
          toast.error(data.error || 'Failed to save session');
          return;
        }

        if (data.pb) setPb(data.pb);
        if (data.newPb) setNewPb(data.newPb);
        if (Array.isArray(data.unlockedAchievements) && data.unlockedAchievements.length > 0) {
          toast.success(`Unlocked: ${data.unlockedAchievements.join(', ')}`);
        } else {
          toast.success('Session saved');
        }
      } catch (err) {
        console.error(err);
        toast.error('Network error');
      }
    };

    saveResult();
  }, [finished, mode, wpm, rawWpm, accuracy, errors, elapsedMs, getTelemetrySnapshot]);

  const targetChar = !finished && currentIndex < activeText.length ? activeText[currentIndex] : '';
  const lastTypedChar = typed.length > 0 ? typed[typed.length - 1] : null;
  const lastExpectedChar = typed.length > 0 ? activeText[typed.length - 1] : null;
  const lastStatus = !lastTypedChar ? 'idle' : lastTypedChar === lastExpectedChar ? 'correct' : 'wrong';
  const xpEarned = Math.max(10, Math.round(wpm * (accuracy / 100)) + Math.max(0, 100 - errors * 2));

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden">
      {/* Hidden touch-device input bridge */}
      <input
        ref={mobileInputRef}
        aria-label="Touch keyboard input for practice"
        value=""
        onChange={(e) => {
          const val = e.target.value;
          if (!val) return;
          handleKey(val[val.length - 1]);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Backspace' || e.key === 'Enter') {
            e.preventDefault();
            handleKey(e.key);
          }
        }}
        className="pointer-events-none fixed left-0 top-0 -z-50 h-px w-px opacity-0"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
      />

      {/* ── TOP HEADER / HUD ── */}
      <div
        className="mb-2 flex w-full shrink-0 flex-col items-stretch justify-between gap-2 text-gray-400 sm:flex-row sm:items-center"
        data-nav-reveal-blocker
      >
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <Link
            href="/practice"
            className="group flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.06] bg-white/[0.03] outline-none transition-colors hover:border-white/[0.12] hover:bg-white/[0.08] focus:ring-2 focus:ring-accent-300"
            title="Leave Practice"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-gray-400 transition-colors group-hover:text-white" />
          </Link>

          <div className="group relative w-full sm:w-auto">
            <select
              value={mode}
              aria-label={description || title}
              onChange={(e) => {
                if (e.target.value) {
                  e.target.blur();
                  router.push(`/practice/${e.target.value}`);
                }
              }}
              className="h-8 w-full appearance-none rounded-full border border-white/[0.06] bg-white/[0.03] px-4 pr-8 text-[12px] font-semibold text-gray-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.02)] outline-none backdrop-blur-md transition-colors hover:border-white/[0.12] hover:bg-white/[0.08] sm:w-auto"
            >
              <option value="" disabled className="bg-[#090C0B] text-gray-500">── Core Drills ──</option>
              <option value="words" className="bg-[#090C0B] text-gray-300">Random Words</option>
              <option value="sentences" className="bg-[#090C0B] text-gray-300">Sentences</option>
              <option value="paragraphs" className="bg-[#090C0B] text-gray-300">Paragraphs</option>
              <option value="home-row" className="bg-[#090C0B] text-gray-300">Home Row Focus</option>
              <option value="top-row" className="bg-[#090C0B] text-gray-300">Top Row Focus</option>
              <option value="bottom-row" className="bg-[#090C0B] text-gray-300">Bottom Row Focus</option>
              <option value="left-hand" className="bg-[#090C0B] text-gray-300">Left Hand Only</option>
              <option value="right-hand" className="bg-[#090C0B] text-gray-300">Right Hand Only</option>
              <option value="numpad" className="bg-[#090C0B] text-gray-300">Numpad</option>

              <option value="" disabled className="bg-[#090C0B] text-gray-500">── Developer Packs ──</option>
              <option value="code" className="bg-[#090C0B] text-gray-300">Mixed Code</option>
              <option value="javascript" className="bg-[#090C0B] text-gray-300">JavaScript</option>
              <option value="typescript" className="bg-[#090C0B] text-gray-300">TypeScript</option>
              <option value="react" className="bg-[#090C0B] text-gray-300">React JSX</option>
              <option value="python" className="bg-[#090C0B] text-gray-300">Python</option>
              <option value="html-css" className="bg-[#090C0B] text-gray-300">HTML & CSS</option>
              <option value="sql" className="bg-[#090C0B] text-gray-300">SQL Queries</option>
              <option value="cpp" className="bg-[#090C0B] text-gray-300">C++</option>
              <option value="java" className="bg-[#090C0B] text-gray-300">Java</option>
              <option value="rust" className="bg-[#090C0B] text-gray-300">Rust</option>
              <option value="go" className="bg-[#090C0B] text-gray-300">Go</option>
              <option value="bash" className="bg-[#090C0B] text-gray-300">Bash Script</option>

              <option value="" disabled className="bg-[#090C0B] text-gray-500">── Timed Sprints ──</option>
              <option value="time-15" className="bg-[#090C0B] text-gray-300">15s Sprint</option>
              <option value="time-30" className="bg-[#090C0B] text-gray-300">30s Sprint</option>
              <option value="time-60" className="bg-[#090C0B] text-gray-300">60s Test</option>
              <option value="time-300" className="bg-[#090C0B] text-gray-300">5m Marathon</option>

              <option value="" disabled className="bg-[#090C0B] text-gray-500">── Specialized ──</option>
              <option value="story" className="bg-[#090C0B] text-gray-300">English Story</option>
              <option value="scientific" className="bg-[#090C0B] text-gray-300">Scientific Terms</option>
              <option value="medical" className="bg-[#090C0B] text-gray-300">Medical Terms</option>
              <option value="legal" className="bg-[#090C0B] text-gray-300">Legal Terms</option>
              <option value="dictionary" className="bg-[#090C0B] text-gray-300">Dictionary Builder</option>
              <option value="punctuation" className="bg-[#090C0B] text-gray-300">Punctuation</option>
              <option value="numbers" className="bg-[#090C0B] text-gray-300">Numbers Mix</option>
              <option value="quotes" className="bg-[#090C0B] text-gray-300">Famous Quotes</option>
              <option value="zen" className="bg-[#090C0B] text-gray-300">Zen Mode</option>
            </select>
            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white opacity-50 transition-transform group-hover:opacity-100">
              <ChevronDown className="h-3 w-3" />
            </div>
          </div>
        </div>

        {/* HUD Capsule (Metrics + Language + Font + Controls) */}
        <div className="flex flex-wrap items-center justify-end gap-2">
          <div className="flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-white/[0.06] bg-white/[0.03] px-3 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.02)] backdrop-blur-md sm:rounded-full">
            {timeLeft !== null && (
              <>
                <div className="flex items-center gap-1 leading-none">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400">TIME</span>
                  <span className={cn('text-[13px] font-bold', timeLeft <= 5 ? 'text-red-400' : 'text-gray-200')}>
                    {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                  </span>
                </div>
                <div className="h-3 w-px bg-white/[0.08]" />
              </>
            )}

            {!isZen && (
              <>
                <div className="flex items-center gap-1 leading-none">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400">WPM</span>
                  <span className="text-[13px] font-bold text-accent-300">{wpm}</span>
                </div>
                <div className="h-3 w-px bg-white/[0.08]" />
                <div className="flex items-center gap-1 leading-none">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400">ACC</span>
                  <span className="text-[13px] font-bold text-gray-200">{accuracy}%</span>
                </div>
                {!timeLimitSeconds && (
                  <>
                    <div className="h-3 w-px bg-white/[0.08]" />
                    <div className="flex items-center gap-1 leading-none">
                      <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400">PROG</span>
                      <span className="text-[13px] font-bold text-white">{Math.floor(progress)}%</span>
                    </div>
                  </>
                )}
              </>
            )}

            {isZen && (
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">
                ∞ Infinite Stream
              </span>
            )}

            <div className="h-3 w-px bg-white/[0.08]" />

            <div className="group relative flex items-center">
              <select
                value={selectedLanguage}
                onChange={(e) => {
                  e.target.blur();
                  handleLanguageChange(e.target.value);
                }}
                aria-label="Practice language"
                className="cursor-pointer appearance-none bg-transparent py-1 pl-1 pr-5 text-[10px] font-bold uppercase tracking-widest text-gray-300 outline-none transition-colors hover:text-white focus:text-accent-300"
              >
                {SUPPORTED_LANGUAGES.map((language) => (
                  <option
                    key={language.code}
                    value={language.code}
                    className="bg-[#090C0B] text-gray-300"
                  >
                    {language.shortLabel} · {language.nativeLabel}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute right-0 text-white opacity-50 transition-opacity group-hover:opacity-100">
                <ChevronDown className="h-3 w-3" />
              </div>
            </div>

            <div className="h-3 w-px bg-white/[0.08]" />

            <div className="group relative flex items-center">
              <select
                value={selectedFont}
                onChange={(e) => {
                  e.target.blur();
                  setSelectedFont(e.target.value);
                }}
                aria-label="Typing font"
                className="cursor-pointer appearance-none bg-transparent pl-1 pr-4 text-[10px] font-bold uppercase tracking-widest text-gray-300 outline-none transition-colors hover:text-white focus:text-accent-300"
              >
                <option value="code" className="bg-[#090C0B] text-gray-300">JetBrains</option>
                <option value="fira-code" className="bg-[#090C0B] text-gray-300">Fira</option>
                <option value="roboto-mono" className="bg-[#090C0B] text-gray-300">Roboto</option>
                <option value="space-mono" className="bg-[#090C0B] text-gray-300">Space</option>
                <option value="ibm-plex-mono" className="bg-[#090C0B] text-gray-300">IBM Plex</option>
              </select>
              <div className="pointer-events-none absolute right-0 text-white opacity-50 transition-opacity group-hover:opacity-100">
                <ChevronDown className="h-3 w-3" />
              </div>
            </div>
          </div>

          {isZen && started && !finished && (
            <button
              type="button"
              onClick={finishNow}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
            >
              <Flag className="h-3 w-3" />
              Finish
            </button>
          )}

          <button
            type="button"
            onClick={() => mobileInputRef.current?.focus()}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-[#090C0B] text-gray-300 transition hover:border-accent-300/50 hover:text-white lg:hidden"
            aria-label="Open mobile keyboard"
            title="Open mobile keyboard"
          >
            <Keyboard className="h-3.5 w-3.5" />
          </button>

          {deck.length > 1 && (
            <button
              type="button"
              onClick={handleNextPrompt}
              className="group flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-[#090C0B] transition-all hover:border-[#00d4b8]/50 hover:bg-white/[0.08]"
              aria-label="Load Next Passage"
              title="Next Passage"
            >
              <SkipForward className="h-3.5 w-3.5 text-gray-300 transition-colors group-hover:text-[#00d4b8]" />
            </button>
          )}

          <button
            type="button"
            onClick={restart}
            className="group flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-[#090C0B] outline-none transition-all hover:border-accent-300/50 hover:bg-white/[0.08] hover:shadow-[0_0_20px_rgba(57,255,20,0.2)] focus-visible:ring-2 focus-visible:ring-accent-300 active:scale-95"
            aria-label="Restart Practice"
            title="Restart (Tab + Enter)"
          >
            <RotateCcw className="h-3.5 w-3.5 text-gray-400 transition-colors group-hover:text-accent-300" />
          </button>
        </div>
      </div>

      {finished ? (
        <div className="min-h-0 w-full flex-1 overflow-hidden">
          <SessionResults
            wpm={wpm}
            rawWpm={rawWpm}
            accuracy={accuracy}
            errors={errors}
            elapsedMs={elapsedMs}
            mode={title || mode}
            wpmHistory={wpmHistory}
            pb={pb}
            newPb={newPb}
            streak={initialStreak}
            xp={initialXp + xpEarned}
            xpEarned={xpEarned}
            onRestart={restart}
            onNext={deck.length > 1 || selectedLanguage !== 'en' ? handleNextPrompt : undefined}
          />
        </div>
      ) : (
        <div
          className="flex min-h-0 w-full flex-1 flex-col items-center gap-3"
          onClick={() => {
            if (window.innerWidth < 1024) {
              mobileInputRef.current?.focus();
            }
          }}
        >
          <div className="relative flex min-h-0 w-full flex-1 flex-col justify-center rounded-2xl border border-white/[0.04] bg-[#090C0B]/40 px-6 py-4 shadow-[0_20px_60px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.02)] backdrop-blur-xl sm:px-10 sm:py-6 lg:px-14 lg:py-8">
            <TypingArea
              text={activeText}
              typed={typed}
              currentIndex={currentIndex}
              finished={finished}
              fontClass={selectedFont}
            />
          </div>

          <div className="w-full shrink-0">
            <VirtualKeyboard
              targetChar={targetChar}
              lastStatus={lastStatus}
              lastTypedChar={lastTypedChar}
            />
          </div>
        </div>
      )}
    </div>
  );
}
