"use client";

import { useEffect, useRef, useState } from 'react';
import { useTypingEngine } from '@/hooks/useTypingEngine';
import TypingArea from '@/components/TypingArea';
import SessionMetrics from '@/components/SessionMetrics';
import { Button } from '@/components/ui/button';
import { recordGameSession } from '@/lib/recordGameSession';
import { ArrowLeft, CheckCircle2, Keyboard, RotateCcw, Sparkles } from 'lucide-react';

interface CustomPracticeClientProps {
  text: string;
  mode?: string;
  onBack?: () => void;
  backLabel?: string;
  onNextPrompt?: () => void;
  nextLabel?: string;
}

export default function CustomPracticeClient({
  text,
  mode = 'custom',
  onBack,
  backLabel = 'Edit Text',
  onNextPrompt,
  nextLabel = 'Next Passage',
}: CustomPracticeClientProps) {
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const savedRunRef = useRef(false);
  const [savedToProfile, setSavedToProfile] = useState(false);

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
  } = useTypingEngine(text);

  useEffect(() => {
    savedRunRef.current = false;
    setSavedToProfile(false);
    restart();
  }, [text, restart]);

  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const activeEl = document.activeElement;
      if (activeEl === mobileInputRef.current) return;
      if (activeEl instanceof HTMLElement && activeEl.closest('input, textarea, select')) return;

      if (e.key === ' ' || e.key === 'Backspace' || e.key === 'Enter' || e.key.length === 1) {
        if (e.key === ' ' || e.key === 'Backspace' || e.key === 'Enter') {
          e.preventDefault();
        }
        handleKey(e.key);
      }
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [handleKey]);

  useEffect(() => {
    if (!finished || savedRunRef.current) return;
    savedRunRef.current = true;
    recordGameSession({
      gameId: mode,
      wpm,
      rawWpm,
      accuracy,
      errors,
      durationMs: Math.max(1000, elapsedMs),
    }).then((ok) => {
      if (ok) setSavedToProfile(true);
    });
  }, [finished, mode, wpm, rawWpm, accuracy, errors, elapsedMs]);

  const handleRestart = () => {
    savedRunRef.current = false;
    setSavedToProfile(false);
    restart();
  };

  return (
    <div className="space-y-5">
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

      <div
        onClick={() => {
          if (window.innerWidth < 1024) {
            mobileInputRef.current?.focus();
          }
        }}
        className="min-h-[9rem] rounded-2xl border border-white/[0.08] bg-[#060b16] p-5 shadow-inner sm:p-6"
      >
        <TypingArea text={text} typed={typed} currentIndex={currentIndex} finished={finished} />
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
            <CheckCircle2 className="h-6 w-6 shrink-0 text-[#00d4b8]" />
            <div>
              <p className="text-sm font-semibold text-white">
                Complete — {wpm} WPM at {accuracy}% accuracy ({errors} {errors === 1 ? 'error' : 'errors'})
              </p>
              <p className="text-xs text-slate-400">
                {savedToProfile
                  ? 'Saved to your analytics & profile history.'
                  : 'Sign in anytime to track custom & tool sessions on your profile.'}
              </p>
            </div>
          </div>
          {onNextPrompt && (
            <Button variant="primary" onClick={onNextPrompt}>
              <Sparkles className="mr-2 h-4 w-4" />
              {nextLabel}
            </Button>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={handleRestart}>
          <RotateCcw className="mr-2 h-3.5 w-3.5" />
          Restart
        </Button>
        {onNextPrompt && !finished && (
          <Button variant="secondary" onClick={onNextPrompt}>
            {nextLabel}
          </Button>
        )}
        {onBack && (
          <Button variant="secondary" onClick={onBack}>
            <ArrowLeft className="mr-2 h-3.5 w-3.5" />
            {backLabel}
          </Button>
        )}
        <Button
          variant="secondary"
          className="lg:hidden"
          onClick={() => mobileInputRef.current?.focus()}
        >
          <Keyboard className="mr-2 h-4 w-4" />
          Open Keyboard
        </Button>
      </div>
    </div>
  );
}
