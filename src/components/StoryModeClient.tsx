"use client";

import { useState, useEffect, useRef } from 'react';
import { useTypingEngine } from '@/hooks/useTypingEngine';
import TypingArea from '@/components/TypingArea';
import SessionMetrics from '@/components/SessionMetrics';
import { Button } from '@/components/ui/button';
import { recordGameSession } from '@/lib/recordGameSession';
import { Keyboard, RotateCcw } from 'lucide-react';

interface Segment {
  id: string;
  chapter: string;
  text: string;
  threshold?: number;
  next?: { high?: string; low?: string };
  ending?: string;
}

const SEGMENTS: Record<string, Segment> = {
  intro_forest: {
    id: 'intro_forest',
    chapter: 'Chapter 1 · Pinehaven Gate',
    text: 'Lanterns flicker across the misty pines as your courier boots strike damp stone. Calibrate your pace cleanly before entering the outer gate.',
    threshold: 45,
    next: { high: 'spire_ridge', low: 'sunken_tunnel' },
  },
  intro_harbor: {
    id: 'intro_harbor',
    chapter: 'Chapter 1 · Brass Harbor',
    text: 'Steamships groan against iron pilings while storm bells ring along the flooded quay. Type swiftly to catch the departing dispatch ferry.',
    threshold: 45,
    next: { high: 'spire_ridge', low: 'sunken_tunnel' },
  },
  spire_ridge: {
    id: 'spire_ridge',
    chapter: 'Chapter 2 · Skyway Ridge',
    text: 'Your brisk sprint clears the checkpoint ahead of dawn shadows. Crossing the narrow suspension cables above wind-carved cliffs takes steady nerve.',
    threshold: 55,
    next: { high: 'cipher_tower', low: 'storm_bridge' },
  },
  sunken_tunnel: {
    id: 'sunken_tunnel',
    chapter: 'Chapter 2 · Flooded Conduit',
    text: 'You slip beneath brass drainage arches to evade roving searchlights. Echoing footsteps force crisp precision along the slick granite ledge.',
    threshold: 48,
    next: { high: 'cipher_tower', low: 'storm_bridge' },
  },
  cipher_tower: {
    id: 'cipher_tower',
    chapter: 'Chapter 3 · Obsidian Beacon',
    text: 'At the summit observatory, copper prisms hum with stored telemetry. Enter the harmonic sequence smoothly before the storm shutters lock.',
    threshold: 62,
    next: { high: 'ending_apex', low: 'ending_sanctuary' },
  },
  storm_bridge: {
    id: 'storm_bridge',
    chapter: 'Chapter 3 · Iron Span',
    text: 'Lightning splits the horizon as gale gusts rattle the steel girders beneath you. Keep every finger disciplined until the relay station doors part.',
    threshold: 52,
    next: { high: 'ending_sanctuary', low: 'ending_ember' },
  },
  ending_apex: {
    id: 'ending_apex',
    chapter: 'Finale · Crown Archive',
    text: 'Every tumbler clicks cleanly into place and the vault unfolds in silver light. Your unmatched velocity secured the complete archive unscathed.',
    ending: 'Legendary Clear! Your blistering speed carried the dispatch cleanly through every high-stakes branch.',
  },
  ending_sanctuary: {
    id: 'ending_sanctuary',
    chapter: 'Finale · Dawn Sanctuary',
    text: 'You deliver the sealed cipher case right as golden sunlight clears the valley mist. Disciplined rhythm turned dangerous terrain into a steady victory.',
    ending: 'Mission Complete! Balanced speed and clean accuracy brought the expedition safely to Dawn Sanctuary.',
  },
  ending_ember: {
    id: 'ending_ember',
    chapter: 'Finale · Ember Outpost',
    text: 'Sparks dance around the hearth as the outpost warden stamps your battered satchel. You outlasted the squall through calm persistence.',
    ending: 'Hard-Earned Victory! You weathered every obstacle safely and delivered the signal intact.',
  },
};

const START_NODES: Array<'intro_forest' | 'intro_harbor'> = ['intro_forest', 'intro_harbor'];

export default function StoryModeClient() {
  const [currentKey, setCurrentKey] = useState<keyof typeof SEGMENTS>('intro_forest');
  const [stepCount, setStepCount] = useState(1);
  const [storyEnded, setStoryEnded] = useState(false);
  const [totalScoreStats, setTotalScoreStats] = useState({ wpms: [] as number[], accs: [] as number[], errors: 0, ms: 0 });
  const mobileInputRef = useRef<HTMLInputElement>(null);

  const segment = SEGMENTS[currentKey];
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
  } = useTypingEngine(segment.text);

  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const activeEl = document.activeElement;
      if (activeEl === mobileInputRef.current) return;
      if (activeEl instanceof HTMLElement && activeEl.closest('input, textarea, select')) return;
      if (e.key === ' ' || e.key === 'Backspace' || e.key.length === 1) {
        if (e.key === ' ') e.preventDefault();
        handleKey(e.key);
      }
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [handleKey]);

  useEffect(() => {
    restart();
    setStoryEnded(false);
  }, [currentKey, restart]);

  useEffect(() => {
    if (!finished) return;
    const seg = SEGMENTS[currentKey];
    const nextStats = {
      wpms: [...totalScoreStats.wpms, wpm],
      accs: [...totalScoreStats.accs, accuracy],
      errors: totalScoreStats.errors + errors,
      ms: totalScoreStats.ms + Math.max(1000, elapsedMs),
    };

    if (seg.ending) {
      setTotalScoreStats(nextStats);
      setStoryEnded(true);
      const avgWpm = Math.round(nextStats.wpms.reduce((a, b) => a + b, 0) / Math.max(1, nextStats.wpms.length));
      const avgAcc = Math.round(nextStats.accs.reduce((a, b) => a + b, 0) / Math.max(1, nextStats.accs.length));
      recordGameSession({
        gameId: 'story-mode',
        wpm: avgWpm,
        accuracy: avgAcc,
        errors: nextStats.errors,
        durationMs: nextStats.ms,
      });
      return;
    }

    if (seg.next) {
      const threshold = seg.threshold ?? 45;
      const nextKey = wpm >= threshold ? seg.next.high : seg.next.low;
      if (nextKey && SEGMENTS[nextKey]) {
        const timer = setTimeout(() => {
          setTotalScoreStats(nextStats);
          setCurrentKey(nextKey as keyof typeof SEGMENTS);
          setStepCount((c) => c + 1);
        }, 450);
        return () => clearTimeout(timer);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  const handleRestartStory = () => {
    const nextStart = currentKey === 'intro_forest' ? 'intro_harbor' : START_NODES[Math.floor(Math.random() * START_NODES.length)];
    setCurrentKey(nextStart);
    setStepCount(1);
    setStoryEnded(false);
    setTotalScoreStats({ wpms: [], accs: [], errors: 0, ms: 0 });
    restart();
  };

  return (
    <div className="space-y-6">
      <input
        ref={mobileInputRef}
        aria-label="Story mode touch input"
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
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-[#4f8dfd]/30 bg-[#4f8dfd]/10 px-3.5 py-1 font-code text-xs text-[#8ab4ff]">
            {segment.chapter} · Scene {stepCount} / 4
          </span>
          {segment.threshold && !storyEnded && (
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-code text-[11px] text-slate-400">
              High Route Target: {segment.threshold}+ WPM
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" className="lg:hidden" onClick={() => mobileInputRef.current?.focus()}>
            <Keyboard className="mr-2 h-3.5 w-3.5" />
            Keyboard
          </Button>
          <Button variant="secondary" onClick={handleRestartStory}>
            <RotateCcw className="mr-2 h-3.5 w-3.5" />
            Restart Story
          </Button>
        </div>
      </div>

      {!storyEnded ? (
        <>
          <div
            onClick={() => {
              if (window.innerWidth < 1024) mobileInputRef.current?.focus();
            }}
            className="min-h-[8rem] rounded-2xl border border-white/[0.08] bg-[#060b16] p-5 sm:p-6"
          >
            <TypingArea text={segment.text} typed={typed} currentIndex={currentIndex} finished={finished} />
          </div>
          <SessionMetrics
            wpm={wpm}
            rawWpm={rawWpm}
            accuracy={accuracy}
            progress={progress}
            elapsedMs={elapsedMs}
          />
          {finished && (
            <p className="text-sm text-[#00d4b8]">
              Evaluating pace ({wpm} WPM)... branching to next chapter.
            </p>
          )}
        </>
      ) : (
        <div className="space-y-4 rounded-2xl border border-[#00d4b8]/30 bg-[#06101b] p-6">
          <p className="font-code text-xs uppercase tracking-widest text-[#00d4b8]">
            Expedition Complete
          </p>
          <p className="text-lg font-semibold text-white">{segment.ending}</p>
          <SessionMetrics
            wpm={wpm}
            rawWpm={rawWpm}
            accuracy={accuracy}
            progress={100}
            elapsedMs={elapsedMs}
          />
          <Button variant="primary" onClick={handleRestartStory}>
            Play Another Route
          </Button>
        </div>
      )}
    </div>
  );
}
