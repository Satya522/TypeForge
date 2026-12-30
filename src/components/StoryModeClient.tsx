"use client";
import { useState, useEffect } from 'react';
import { useTypingEngine } from '@/hooks/useTypingEngine';
import TypingArea from '@/components/TypingArea';
import SessionMetrics from '@/components/SessionMetrics';
import { Button } from '@/components/ui/button';

interface Segment {
  id: string;
  chapter: string;
  text: string;
  threshold?: number;
  next?: { high?: string; low?: string };
  ending?: string;
}

const SEGMENTS: Record<string, Segment> = {
  intro: {
    id: 'intro',
    chapter: 'Chapter 1 · Trailhead',
    text: 'You embark on a journey through a dense forest. Type this sentence to continue.',
    threshold: 40,
    next: { high: 'river', low: 'cave' },
  },
  river: {
    id: 'river',
    chapter: 'Chapter 2A · Silver Rapids',
    text: 'You arrive at a rushing river. Quickly type these words to build a bridge across.',
    threshold: 45,
    next: { high: 'treasure', low: 'swamp' },
  },
  cave: {
    id: 'cave',
    chapter: 'Chapter 2B · Whispering Cavern',
    text: 'The path leads you into a dark cave. Carefully type this passage to avoid waking the bats.',
    threshold: 35,
    next: { high: 'treasure', low: 'swamp' },
  },
  treasure: {
    id: 'treasure',
    chapter: 'Finale · Sunken Vault',
    text: 'You discover a hidden treasure chest. Type this final line to unlock your reward.',
    ending: 'Congratulations! Your pace and accuracy guided you straight to the sunken vault.',
  },
  swamp: {
    id: 'swamp',
    chapter: 'Finale · Misty Mire',
    text: 'You slip into a murky swamp. Type your way out carefully to reach dry ground.',
    ending: 'Well done! You weathered the mist and completed the expedition.',
  },
};

export default function StoryModeClient() {
  const [currentKey, setCurrentKey] = useState<keyof typeof SEGMENTS>('intro');
  const [stepCount, setStepCount] = useState(1);
  const [storyEnded, setStoryEnded] = useState(false);

  const segment = SEGMENTS[currentKey];
  const {
    finished,
    typed,
    currentIndex,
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
      if (e.key === ' ' || e.key === 'Backspace' || e.key.length === 1) {
        if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentKey, restart]);

  useEffect(() => {
    if (!finished) return;
    const seg = SEGMENTS[currentKey];
    if (seg.ending) {
      setStoryEnded(true);
      return;
    }
    if (seg.next) {
      const threshold = seg.threshold ?? 40;
      const nextKey = wpm >= threshold ? seg.next.high : seg.next.low;
      if (nextKey && SEGMENTS[nextKey]) {
        const timer = setTimeout(() => {
          setCurrentKey(nextKey as keyof typeof SEGMENTS);
          setStepCount((c) => c + 1);
        }, 450);
        return () => clearTimeout(timer);
      }
    }
  }, [finished, currentKey, wpm]);

  const handleRestartStory = () => {
    setCurrentKey('intro');
    setStepCount(1);
    setStoryEnded(false);
    restart();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="rounded-full border border-[#4f8dfd]/30 bg-[#4f8dfd]/10 px-3.5 py-1 font-code text-xs text-[#8ab4ff]">
          {segment.chapter} · Scene {stepCount} / 3
        </span>
        <Button variant="secondary" onClick={handleRestartStory}>
          Restart Story
        </Button>
      </div>

      {!storyEnded ? (
        <>
          <div className="min-h-[7rem] rounded-2xl border border-white/[0.08] bg-[#060b16] p-5">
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
              Evaluating pace... branching to next scene.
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
