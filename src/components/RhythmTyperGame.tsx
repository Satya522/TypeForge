"use client";

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Headphones, Play, RotateCcw, Trophy, Volume2, VolumeX, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

const BEAT_WORDS = [
  'pulse', 'tempo', 'synth', 'laser', 'drift', 'neon', 'phase', 'chord',
  'groove', 'cadence', 'vortex', 'strobe', 'velocity', 'cascade', 'crystal',
  'matrix', 'quantum', 'kinetic', 'echo', 'signal', 'rhythm', 'harmonic',
  'radiance', 'cyber', 'prism', 'hyper', 'ignite', 'sonic', 'orbit', 'flux'
];

const BPM_OPTIONS = [
  { label: '108 BPM · Synthwave', bpm: 108 },
  { label: '126 BPM · House', bpm: 126 },
  { label: '144 BPM · Overdrive', bpm: 144 },
];

export default function RhythmTyperGame() {
  const [status, setStatus] = useState<'idle' | 'playing' | 'gameover'>('idle');
  const [bpm, setBpm] = useState(126);
  const [muted, setMuted] = useState(false);

  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [wordsDone, setWordsDone] = useState(0);
  const [perfectHits, setPerfectHits] = useState(0);
  const [totalHits, setTotalHits] = useState(0);

  const [currentWord, setCurrentWord] = useState('synth');
  const [typedIndex, setTypedIndex] = useState(0);
  const [beatPhase, setBeatPhase] = useState(0); // 0..1 within current beat
  const [judgement, setJudgement] = useState<{ label: string; color: string; id: number } | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const beatStartRef = useRef<number>(0);
  const lastBeatIndexRef = useRef<number>(-1);
  const stateRef = useRef({
    status,
    currentWord,
    typedIndex,
    combo,
    bpm,
    muted,
  });

  useEffect(() => {
    stateRef.current = { status, currentWord, typedIndex, combo, bpm, muted };
  }, [status, currentWord, typedIndex, combo, bpm, muted]);

  const getAudio = useCallback(() => {
    if (typeof window === 'undefined') return null;
    if (!audioCtxRef.current) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) audioCtxRef.current = new AC();
    }
    if (audioCtxRef.current?.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const triggerBeatDrum = useCallback(
    (isStrong: boolean) => {
      if (stateRef.current.muted) return;
      const ctx = getAudio();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (isStrong) {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now);
        osc.stop(now + 0.16);
      } else {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.05);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.start(now);
        osc.stop(now + 0.06);
      }
    },
    [getAudio]
  );

  const triggerKeyTone = useCallback(
    (tier: 'perfect' | 'great' | 'ok' | 'miss') => {
      if (stateRef.current.muted) return;
      const ctx = getAudio();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (tier === 'miss') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(135, now);
        osc.frequency.linearRampToValueAtTime(90, now + 0.09);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      } else {
        const freq = tier === 'perfect' ? 880 : tier === 'great' ? 660 : 495;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.start(now);
        osc.stop(now + 0.07);
      }
    },
    [getAudio]
  );

  const pickNextWord = useCallback((exclude?: string) => {
    const pool = BEAT_WORDS.filter((w) => w !== exclude);
    return pool[Math.floor(Math.random() * pool.length)] || 'pulse';
  }, []);

  const startGame = () => {
    getAudio();
    beatStartRef.current = performance.now();
    lastBeatIndexRef.current = -1;
    setTimeLeft(60);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setWordsDone(0);
    setPerfectHits(0);
    setTotalHits(0);
    setJudgement(null);
    setCurrentWord(pickNextWord());
    setTypedIndex(0);
    setStatus('playing');
  };

  // Continuous RAF Beat Metronome
  useEffect(() => {
    if (status !== 'playing') return;
    let rafId = 0;

    const tick = (now: number) => {
      const beatMs = 60000 / stateRef.current.bpm;
      const elapsed = now - beatStartRef.current;
      const beatIdx = Math.floor(elapsed / beatMs);
      const phase = (elapsed % beatMs) / beatMs;
      setBeatPhase(phase);

      if (beatIdx > lastBeatIndexRef.current) {
        lastBeatIndexRef.current = beatIdx;
        triggerBeatDrum(beatIdx % 2 === 0);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [status, triggerBeatDrum]);

  // 60s Round Timer
  useEffect(() => {
    if (status !== 'playing') return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setStatus('gameover');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [status]);

  // Unified Keydown Input
  useEffect(() => {
    if (status !== 'playing') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.length !== 1) return;

      const word = stateRef.current.currentWord;
      const idx = stateRef.current.typedIndex;
      const expected = word[idx];

      setTotalHits((h) => h + 1);

      if (e.key !== expected) {
        setCombo(0);
        triggerKeyTone('miss');
        setJudgement({ label: 'MISS', color: 'text-rose-400', id: Date.now() });
        return;
      }

      const beatMs = 60000 / stateRef.current.bpm;
      const phase = ((performance.now() - beatStartRef.current) % beatMs) / beatMs;
      const distFromBeat = Math.min(phase, 1 - phase);

      let tier: 'perfect' | 'great' | 'ok' = 'ok';
      let pts = 25;
      if (distFromBeat <= 0.24) {
        tier = 'perfect';
        pts = 60;
        setPerfectHits((p) => p + 1);
        setJudgement({ label: 'PERFECT', color: 'text-amber-300', id: Date.now() });
      } else if (distFromBeat <= 0.38) {
        tier = 'great';
        pts = 40;
        setJudgement({ label: 'GREAT', color: 'text-fuchsia-300', id: Date.now() });
      } else {
        setJudgement({ label: 'GOOD', color: 'text-cyan-300', id: Date.now() });
      }

      triggerKeyTone(tier);
      const nextCombo = stateRef.current.combo + 1;
      const multiplier = Math.min(4, 1 + Math.floor(nextCombo / 8));
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setScore((s) => s + pts * multiplier);

      if (idx + 1 >= word.length) {
        setWordsDone((w) => w + 1);
        setCurrentWord(pickNextWord(word));
        setTypedIndex(0);
      } else {
        setTypedIndex(idx + 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, triggerKeyTone, pickNextWord]);

  const multiplier = Math.min(4, 1 + Math.floor(combo / 8));
  const beatGlow = beatPhase < 0.2 || beatPhase > 0.85;
  const perfectRate = totalHits > 0 ? Math.round((perfectHits / totalHits) * 100) : 100;

  return (
    <div className="relative flex h-full w-full select-none flex-col overflow-hidden bg-[#04030c] font-sans text-slate-100">
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-150"
        style={{
          background: beatGlow
            ? 'radial-gradient(circle at 50% 45%, rgba(217,70,239,0.2), transparent 62%)'
            : 'radial-gradient(circle at 50% 45%, rgba(79,141,253,0.12), transparent 65%)',
        }}
      />

      {/* Top HUD */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#060412]/90 px-4 py-3 pr-36 sm:px-6 lg:pr-32">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-fuchsia-400/35 bg-fuchsia-500/15 text-fuchsia-300">
            <Headphones className="h-5 w-5" />
          </div>
          <div>
            <p className="font-code text-[10px] uppercase tracking-[0.2em] text-fuchsia-400">
              {bpm} BPM Synth Pulse
            </p>
            <h2 className="text-base font-bold text-white sm:text-lg">Rhythm Typer</h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 font-code text-xs">
          <div>
            <span className="text-slate-500">TIME </span>
            <span className={timeLeft <= 10 ? 'font-bold text-rose-400' : 'font-bold text-cyan-300'}>
              {timeLeft}s
            </span>
          </div>
          <div>
            <span className="text-slate-500">MULT </span>
            <span className="font-bold text-amber-300">{multiplier}x</span>
          </div>
          <div>
            <span className="text-slate-500">COMBO </span>
            <span className="font-bold text-fuchsia-300">{combo}</span>
          </div>
          <div>
            <span className="text-slate-500">SCORE </span>
            <span className="font-bold text-white">{score}</span>
          </div>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute beat audio' : 'Mute beat audio'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-slate-300 hover:text-white"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Main Beat Stage */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6">
        {status === 'playing' && (
          <>
            {/* Beat Judgement Feedback */}
            <div className="mb-6 h-7">
              <AnimatePresence mode="wait">
                {judgement && (
                  <motion.span
                    key={judgement.id}
                    initial={{ opacity: 0, scale: 0.85, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`font-code text-sm font-black tracking-[0.28em] ${judgement.color}`}
                  >
                    {judgement.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            {/* Converging Beat Receptor Bar */}
            <div className="relative mb-10 flex h-12 w-full max-w-lg items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#080616]/90">
              <div
                className="absolute left-0 h-3 w-3 rounded-full bg-fuchsia-400 shadow-[0_0_12px_#e879f9]"
                style={{ left: `${beatPhase * 50}%`, transform: 'translateX(-50%)' }}
              />
              <div
                className="absolute right-0 h-3 w-3 rounded-full bg-cyan-400 shadow-[0_0_12px_#22d3ee]"
                style={{ right: `${beatPhase * 50}%`, transform: 'translateX(50%)' }}
              />
              <div
                className={`h-8 w-8 rounded-full border-2 transition-transform duration-75 ${
                  beatGlow
                    ? 'scale-110 border-amber-300 bg-fuchsia-500/35 shadow-[0_0_24px_rgba(232,121,249,0.8)]'
                    : 'scale-95 border-white/25 bg-white/[0.04]'
                }`}
              />
            </div>

            {/* Word Display */}
            <div className="flex flex-wrap justify-center gap-1 font-code text-4xl font-black tracking-[0.12em] sm:text-6xl">
              {currentWord.split('').map((char, idx) => {
                const done = idx < typedIndex;
                const active = idx === typedIndex;
                return (
                  <span
                    key={idx}
                    className={`rounded-md px-1 transition-all duration-75 ${
                      done
                        ? 'text-fuchsia-300 drop-shadow-[0_0_12px_rgba(232,121,249,0.7)]'
                        : active
                          ? 'scale-110 border-b-4 border-cyan-400 text-white'
                          : 'text-slate-600'
                    }`}
                  >
                    {char.toUpperCase()}
                  </span>
                );
              })}
            </div>

            <p className="mt-8 font-code text-xs uppercase tracking-[0.22em] text-slate-500">
              Hit keys as the neon orbs converge · Words Cleared: {wordsDone}
            </p>
          </>
        )}
      </div>

      {/* Idle / Gameover Overlay */}
      <AnimatePresence>
        {status !== 'playing' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-[#04030c]/92 p-4 backdrop-blur-xl"
          >
            <div className="w-full max-w-lg rounded-3xl border border-fuchsia-500/30 bg-[#090617] p-8 text-center shadow-2xl">
              {status === 'idle' ? (
                <>
                  <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-fuchsia-400/35 bg-fuchsia-500/15 text-fuchsia-300">
                    <Headphones className="h-8 w-8" />
                  </div>
                  <p className="font-code text-xs uppercase tracking-[0.25em] text-fuchsia-400">
                    EDM Beat Sync
                  </p>
                  <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-5xl">
                    RHYTHM TYPER
                  </h1>
                  <p className="mx-auto mt-3 max-w-md text-sm text-slate-400">
                    Time your keystrokes with the converging synth pulse to unlock up to <strong>4x beat multipliers</strong>.
                  </p>

                  <div className="mt-6 flex flex-wrap justify-center gap-2">
                    {BPM_OPTIONS.map((opt) => (
                      <button
                        key={opt.bpm}
                        type="button"
                        onClick={() => setBpm(opt.bpm)}
                        className={`rounded-xl border px-3 py-2 font-code text-xs font-semibold transition ${
                          bpm === opt.bpm
                            ? 'border-fuchsia-400 bg-fuchsia-500/20 text-white'
                            : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <Button onClick={startGame} className="mt-8 w-full max-w-xs py-6 text-base font-bold">
                    <Play className="mr-2 h-5 w-5 fill-current" />
                    START BEAT TRACK
                  </Button>
                </>
              ) : (
                <>
                  <Trophy className="mx-auto mb-4 h-14 w-14 text-amber-400" />
                  <h2 className="text-3xl font-black uppercase text-white sm:text-4xl">
                    SET COMPLETE
                  </h2>
                  <div className="my-6 grid grid-cols-3 gap-3 text-center font-code">
                    <div className="rounded-xl border border-white/10 bg-[#04030c] p-3">
                      <p className="text-[10px] uppercase text-slate-500">Score</p>
                      <p className="mt-1 text-xl font-bold text-fuchsia-300">{score}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[#04030c] p-3">
                      <p className="text-[10px] uppercase text-slate-500">Max Combo</p>
                      <p className="mt-1 text-xl font-bold text-amber-300">{maxCombo}x</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[#04030c] p-3">
                      <p className="text-[10px] uppercase text-slate-500">Perfect %</p>
                      <p className="mt-1 text-xl font-bold text-cyan-300">{perfectRate}%</p>
                    </div>
                  </div>
                  <Button onClick={startGame} className="w-full max-w-xs">
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Drop Another Track
                  </Button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
