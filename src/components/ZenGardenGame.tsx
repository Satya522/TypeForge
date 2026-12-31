"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, Wind, CircleDashed } from 'lucide-react';
import { useMechanicalSound } from '@/hooks/useMechanicalSound';
import { buildUniqueQueue } from '@/lib/textPool';
import { recordGameSession } from '@/lib/recordGameSession';

const ZEN_QUOTES = [
  "Empty your mind, be formless, shapeless, like water.",
  "Nature does not hurry, yet everything is accomplished.",
  "Silence is a true friend who never betrays.",
  "Simplicity, patience, compassion. These three are your greatest treasures.",
  "When you realize nothing is lacking, the whole world belongs to you.",
  "Walk as if you are kissing the Earth with your feet.",
  "Flow with whatever may happen, and let your mind be free.",
  "A journey of a thousand miles begins with a single step.",
  "Write your code like poetry. Let it flow, pure and unobstructed.",
  "Quiet the rush in your hands and speed arrives without force.",
  "Discipline is a gentle rhythm repeated until effortless.",
  "Clean breath, steady posture, unhurried precision on every key.",
  "Do not chase velocity; chase zero wasted motion between keys.",
  "A calm mind catches errors before the finger ever leaves home row.",
  "Patience transforms complex syntax into familiar muscle memory.",
  "Focus completely on the current letter; the paragraph finishes itself.",
  "Smooth movement is fast movement when the wrists remain relaxed.",
  "Leave tension outside the session and keep only measured cadence.",
  "Awareness turns awkward transitions into balanced two-hand flow.",
  "Small deliberate moments compound into remarkable craft over time.",
  "Let each sentence unfold like clear water moving over river stone.",
  "Presence turns routine practice into quiet engineering clarity.",
  "Listen to the steady click of rhythm rather than racing a clock.",
  "Return to center after every slip without frustration or haste."
];

function ZenParticles() {
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; scale: number; duration: number; delay: number }[]>([]);

  useEffect(() => {
    const arr = Array.from({ length: 24 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      scale: Math.random() * 0.5 + 0.25,
      duration: Math.random() * 20 + 20,
      delay: Math.random() * 8,
    }));
    setParticles(arr);
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-40 mix-blend-screen">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute"
          style={{ width: 10, height: 10, left: `${p.x}%`, top: '-5%' }}
          animate={{
            y: ['0vh', '110vh'],
            x: ['0%', '40%', '-40%', '0%'],
            rotate: [0, 180, 360],
          }}
          transition={{
            y: { duration: p.duration, repeat: Infinity, ease: 'linear', delay: p.delay },
            x: { duration: p.duration * 0.8, repeat: Infinity, ease: 'easeInOut', repeatType: 'mirror', delay: p.delay },
            rotate: { duration: p.duration * 0.3, repeat: Infinity, ease: 'linear' }
          }}
        >
          <div
            className="h-full w-full rounded-full bg-emerald-500 opacity-70 blur-[2px] shadow-[0_0_15px_#10b981]"
            style={{ transform: `scale(${p.scale})` }}
          />
        </motion.div>
      ))}
    </div>
  );
}

export default function ZenGardenGame() {
  const queueRef = useRef<string[]>([]);
  const sessionStartRef = useRef<number | null>(null);
  const [targetPhrase, setTargetPhrase] = useState<string>(ZEN_QUOTES[0]);
  const [typedChars, setTypedChars] = useState<string[]>([]);
  const [phrasesCompleted, setPhrasesCompleted] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const mobileInputRef = useRef<HTMLInputElement>(null);
  const playKeystroke = useMechanicalSound(true);

  useEffect(() => {
    const queue = buildUniqueQueue(ZEN_QUOTES, ZEN_QUOTES.length);
    queueRef.current = queue.slice(1);
    setTargetPhrase(queue[0]);
    setTypedChars([]);
  }, []);

  const loadNextPhrase = useCallback(() => {
    setIsTransitioning(true);
    setTimeout(() => {
      if (queueRef.current.length === 0) {
        queueRef.current = buildUniqueQueue(ZEN_QUOTES, ZEN_QUOTES.length).filter((q) => q !== targetPhrase);
      }
      const next = queueRef.current.shift() ?? ZEN_QUOTES[0];
      setTargetPhrase(next);
      setTypedChars([]);
      setIsTransitioning(false);
    }, 900);
  }, [targetPhrase]);

  const processChar = useCallback(
    (char: string) => {
      if (isTransitioning || !targetPhrase) return;
      if (!sessionStartRef.current) sessionStartRef.current = Date.now();
      const currentTargetChar = targetPhrase[typedChars.length];
      setTotalKeystrokes((prev) => prev + 1);

      if (char === currentTargetChar) {
        const nextLen = typedChars.length + 1;
        setTypedChars((prev) => [...prev, char]);
        setCorrectKeystrokes((prev) => prev + 1);
        playKeystroke('normal');

        if (nextLen === targetPhrase.length) {
          playKeystroke('space');
          setPhrasesCompleted((prev) => prev + 1);
          const durationMs = Math.max(1500, Date.now() - (sessionStartRef.current ?? Date.now()));
          const liveWpm = Math.round(((correctKeystrokes + 1) / 5) / (durationMs / 60000));
          const liveAcc = Math.round(((correctKeystrokes + 1) / Math.max(1, totalKeystrokes + 1)) * 100);
          recordGameSession({
            gameId: 'zen-garden',
            wpm: liveWpm,
            accuracy: liveAcc,
            errors: Math.max(0, totalKeystrokes - correctKeystrokes),
            durationMs,
          });
          loadNextPhrase();
        }
      } else {
        playKeystroke('error');
      }
    },
    [isTransitioning, targetPhrase, typedChars.length, playKeystroke, loadNextPhrase, correctKeystrokes, totalKeystrokes]
  );

  useEffect(() => {
    if (isTransitioning) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.length > 1 || e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.activeElement === mobileInputRef.current) return;
      processChar(e.key);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTransitioning, processChar]);

  const accuracy = totalKeystrokes > 0 ? ((correctKeystrokes / totalKeystrokes) * 100).toFixed(1) : '100.0';
  const isPerfect = accuracy === '100.0' && totalKeystrokes > 0;

  return (
    <div
      className="relative flex h-full w-full select-none flex-col items-center justify-center overflow-hidden bg-[#020503] font-sans"
      onClick={() => mobileInputRef.current?.focus()}
    >
      <input
        ref={mobileInputRef}
        aria-label="Zen Garden typing input"
        className="pointer-events-none fixed left-0 top-0 -z-50 h-px w-px opacity-0"
        value=""
        onChange={(e) => {
          const val = e.target.value;
          if (val) processChar(val[val.length - 1]);
        }}
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
      />

      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.08) 0%, transparent 60%)' }}
        animate={{ scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_center,transparent_40%,#000_100%)]" />
      <ZenParticles />

      {/* Top HUD */}
      <div className="absolute left-0 top-14 z-20 flex w-full flex-wrap items-center justify-between gap-3 px-4 text-xs font-bold uppercase tracking-widest text-emerald-300 sm:top-4 sm:pl-8 sm:pr-44 lg:pr-32 sm:text-sm">
        <div className="flex items-center gap-2.5 rounded-full border border-emerald-900/40 bg-emerald-950/30 px-4 py-2 backdrop-blur-md">
          <Wind className="h-4 w-4 text-emerald-400" />
          <span>Harmony: {accuracy}%</span>
          {isPerfect && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="ml-1 h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#10b981]" />
          )}
        </div>
        <div className="flex items-center gap-2.5 rounded-full border border-emerald-900/40 bg-emerald-950/30 px-4 py-2 backdrop-blur-md">
          <span>Mantras: {phrasesCompleted}</span>
          <Leaf className="h-4 w-4 text-emerald-400" />
        </div>
      </div>

      {/* Quote Area */}
      <div className="relative z-20 w-full max-w-5xl px-6 sm:px-10">
        <AnimatePresence mode="wait">
          {!isTransitioning && (
            <motion.div
              key={targetPhrase}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12, transition: { duration: 0.35 } }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="whitespace-pre-wrap break-words text-center text-2xl font-light leading-relaxed tracking-wide sm:text-4xl lg:text-5xl"
            >
              {targetPhrase.split('').map((char, index) => {
                const isTyped = index < typedChars.length;
                const isCurrent = index === typedChars.length;

                return (
                  <span
                    key={index}
                    className={`relative inline transition-colors duration-200 ${
                      isTyped ? 'text-emerald-400 drop-shadow-[0_0_12px_rgba(16,185,129,0.4)]' : 'text-gray-500'
                    }`}
                  >
                    {char}
                    {isCurrent && (
                      <motion.span
                        layoutId="zenCursor"
                        className="absolute -bottom-1 left-0 right-0 h-[2px] bg-emerald-400 shadow-[0_0_8px_#10b981]"
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                      />
                    )}
                  </span>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {isTransitioning && (
          <div className="flex items-center justify-center py-8">
            <CircleDashed className="h-14 w-14 animate-[spin_6s_linear_infinite] text-emerald-400/70" />
          </div>
        )}
      </div>

      <div className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 text-center text-xs font-bold uppercase tracking-[0.28em] text-emerald-500/60">
        Breathe and Type · Tap anywhere on mobile
      </div>
    </div>
  );
}
