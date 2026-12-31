"use client";

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useTypingEngine } from '@/hooks/useTypingEngine';
import TypingArea from '@/components/TypingArea';
import SessionMetrics from '@/components/SessionMetrics';
import VirtualKeyboard from '@/components/VirtualKeyboard';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { ArrowLeft, Eye, EyeOff, Flame, Keyboard, RefreshCw, Sparkles, Target } from 'lucide-react';
import type { WeakKeyCandidate } from '@/lib/weakKeyDrills';

interface WeakKeysClientProps {
  initialKeys: string[];
  initialDrillText: string;
  source: 'telemetry' | 'custom' | 'default';
  candidates: WeakKeyCandidate[];
  authenticated: boolean;
}

const QUICK_KEYS = ['q', 'w', 'e', 'r', 't', 'z', 'x', 'c', 'v', 'b', 'p', 'k', ';', ',', '.', '/', '-', '{', '}'];

export default function WeakKeysClient({
  initialKeys,
  initialDrillText,
  source,
  candidates,
  authenticated,
}: WeakKeysClientProps) {
  const [selectedKeys, setSelectedKeys] = useState<string[]>(initialKeys);
  const [activeSource, setActiveSource] = useState<'telemetry' | 'custom' | 'default'>(source);
  const [drillText, setDrillText] = useState<string>(initialDrillText);
  const [variant, setVariant] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showKeyboard, setShowKeyboard] = useState(true);
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const savedRunRef = useRef(false);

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
    getTelemetrySnapshot,
  } = useTypingEngine(drillText);

  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.activeElement === mobileInputRef.current) return;
      if (e.key === ' ' || e.key === 'Backspace' || e.key.length === 1) {
        if (e.key === ' ') e.preventDefault();
        handleKey(e.key);
      }
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [handleKey]);

  useEffect(() => {
    if (!finished || savedRunRef.current) return;
    savedRunRef.current = true;

    const saveRun = async () => {
      try {
        const res = await fetch('/api/practice/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'weak-keys',
            wpm,
            rawWpm,
            accuracy,
            errors,
            duration: Math.max(1000, elapsedMs),
            telemetry: getTelemetrySnapshot(),
          }),
        });
        if (res.status === 401) {
          toast.info(`Recovery complete (${wpm} WPM · ${accuracy}% acc)! Sign in to save telemetry.`);
        } else if (res.ok) {
          toast.success(`Weak-key recovery saved! ${wpm} WPM · ${accuracy}% acc`);
        }
      } catch {
        // Non-blocking save failure
      }
    };

    saveRun();
  }, [finished, wpm, rawWpm, accuracy, errors, elapsedMs, getTelemetrySnapshot]);

  const fetchNewDrill = async (keysToUse: string[], nextVariant: number) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        keys: keysToUse.join(','),
        v: String(nextVariant),
      });
      const res = await fetch(`/api/practice/weak-keys?${qs.toString()}`);
      if (res.ok) {
        const data = await res.json();
        if (data.drillText) {
          savedRunRef.current = false;
          setDrillText(data.drillText);
          setSelectedKeys(data.keys || keysToUse);
          restart();
        }
      }
    } catch {
      toast.error('Could not regenerate drill right now.');
    } finally {
      setLoading(false);
    }
  };

  const toggleKey = (key: string) => {
    const exists = selectedKeys.includes(key);
    let nextKeys = exists ? selectedKeys.filter((k) => k !== key) : [...selectedKeys, key];
    if (nextKeys.length === 0) return;
    if (nextKeys.length > 6) nextKeys = nextKeys.slice(nextKeys.length - 6);
    const nextVar = variant + 1;
    setVariant(nextVar);
    setSelectedKeys(nextKeys);
    setActiveSource('custom');
    fetchNewDrill(nextKeys, nextVar);
  };

  const targetChar = !finished && currentIndex < drillText.length ? drillText[currentIndex] : '';
  const lastTypedChar = typed.length > 0 ? typed[typed.length - 1] : null;
  const lastExpectedChar = typed.length > 0 ? drillText[typed.length - 1] : null;
  const lastStatus: 'idle' | 'correct' | 'wrong' = !lastTypedChar
    ? 'idle'
    : lastTypedChar === lastExpectedChar
      ? 'correct'
      : 'wrong';

  return (
    <div className="space-y-6">
      <input
        ref={mobileInputRef}
        aria-label="Weak-key recovery touch input"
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

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/practice"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-[#4f8dfd]/40 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Practice Modules
        </Link>

        {!authenticated && (
          <Link
            href="/login?callbackUrl=/practice/weak-keys"
            className="inline-flex items-center gap-2 rounded-full border border-[#00d4b8]/30 bg-[#00d4b8]/10 px-4 py-1.5 text-xs font-semibold text-[#00d4b8] transition-colors hover:bg-[#00d4b8]/20"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Sign in for auto telemetry detection
          </Link>
        )}
      </div>

      {/* Key Selector & Telemetry Breakdown */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#060b16] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-[#00d4b8]" />
            <span className="font-code text-xs uppercase tracking-wider text-slate-300">
              {activeSource === 'telemetry'
                ? 'Detected Weakest Keys (From Recent Telemetry)'
                : 'Target Focus Keys (Select up to 6)'}
            </span>
          </div>
          <Button
            variant="secondary"
            disabled={loading}
            onClick={() => {
              const nextVar = variant + 1;
              setVariant(nextVar);
              fetchNewDrill(selectedKeys, nextVar);
            }}
          >
            <RefreshCw className={`mr-2 h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            New Warmup Pattern
          </Button>
        </div>

        {candidates.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {candidates.map((cand) => (
              <div
                key={cand.key}
                className="inline-flex items-center gap-2 rounded-lg border border-amber-400/25 bg-amber-400/10 px-3 py-1.5 font-code text-xs text-amber-200"
              >
                <span className="font-bold uppercase text-white">{cand.key}</span>
                <span className="text-[10px] text-amber-300/80">
                  {cand.misses} misses · {cand.avgPauseMs}ms avg
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-1.5">
          {QUICK_KEYS.map((key) => {
            const active = selectedKeys.includes(key);
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleKey(key)}
                className={`h-8 min-w-[2rem] rounded-lg border px-2 font-code text-xs font-bold uppercase transition-colors ${
                  active
                    ? 'border-[#4f8dfd] bg-[#4f8dfd]/20 text-white'
                    : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25 hover:text-white'
                }`}
              >
                {key}
              </button>
            );
          })}
        </div>
      </div>

      {/* Typing Engine Stage */}
      <div
        onClick={() => mobileInputRef.current?.focus()}
        className="min-h-[8rem] cursor-text rounded-2xl border border-white/[0.1] bg-[#060b16] p-5"
      >
        <TypingArea text={drillText} typed={typed} currentIndex={currentIndex} finished={finished} />
      </div>

      <SessionMetrics
        wpm={wpm}
        rawWpm={rawWpm}
        accuracy={accuracy}
        progress={progress}
        elapsedMs={elapsedMs}
      />

      {finished && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#00d4b8]/35 bg-[#06101b] p-5">
          <div className="flex items-center gap-3">
            <Flame className="h-6 w-6 text-[#00d4b8]" />
            <div>
              <p className="text-sm font-semibold text-white">
                Warmup Complete — {wpm} WPM at {accuracy}% accuracy
              </p>
              <p className="text-xs text-slate-400">
                Generate a fresh pattern or jump into a speed sprint while your fingers are warm.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="primary"
              onClick={() => {
                const nextVar = variant + 1;
                setVariant(nextVar);
                fetchNewDrill(selectedKeys, nextVar);
              }}
            >
              Next Recovery Pattern
            </Button>
            <Link
              href="/practice/time-30"
              className="inline-flex items-center rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-200 hover:border-[#4f8dfd]/50 hover:text-white"
            >
              30s Speed Test
            </Link>
          </div>
        </div>
      )}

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
        <Button
          variant="secondary"
          onClick={() => {
            const nextVar = variant + 1;
            setVariant(nextVar);
            fetchNewDrill(selectedKeys, nextVar);
          }}
        >
          Restart Warmup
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
