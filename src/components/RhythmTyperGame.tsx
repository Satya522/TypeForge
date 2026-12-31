"use client";

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Headphones, Play, RotateCcw, Trophy, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { buildUniqueQueue } from '@/lib/textPool';
import { recordGameSession } from '@/lib/recordGameSession';

const BEAT_WORDS = [
  'pulse', 'tempo', 'synth', 'laser', 'drift', 'neon', 'phase', 'chord',
  'groove', 'cadence', 'vortex', 'strobe', 'velocity', 'cascade', 'crystal',
  'matrix', 'quantum', 'kinetic', 'echo', 'signal', 'rhythm', 'harmonic',
  'radiance', 'cyber', 'prism', 'hyper', 'ignite', 'sonic', 'orbit', 'flux',
  'aurora', 'binary', 'cobalt', 'dynamo', 'eclipse', 'fusion', 'galaxy', 'horizon',
  'impulse', 'jupiter', 'krypton', 'lumen', 'mirage', 'nova', 'octane', 'paradox',
  'quasar', 'reactor', 'spectrum', 'thruster', 'ultraviolet', 'vector', 'whisper',
  'xenon', 'zenith', 'amber', 'blizzard', 'cipher', 'delta', 'ether', 'falcon',
  'glacier', 'helix', 'inferno', 'javelin', 'karma', 'lightning', 'monolith',
  'nebula', 'obsidian', 'phantom', 'quicksilver', 'resonance', 'starlight', 'titan'
];

const BPM_OPTIONS = [
  { label: '108 BPM · Synthwave', bpm: 108 },
  { label: '126 BPM · House', bpm: 126 },
  { label: '144 BPM · Overdrive', bpm: 144 },
];

interface BeatBurst {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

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
  const [judgement, setJudgement] = useState<{ label: string; color: string; id: number } | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const beatStartRef = useRef<number>(0);
  const lastBeatIndexRef = useRef<number>(-1);

  const stageFxRef = useRef({
    width: 900,
    height: 550,
    bursts: [] as BeatBurst[],
    eqBars: Array.from({ length: 28 }, () => 0.2),
    shockRing: 0,
    shockColor: '#e879f9',
  });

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
      const fx = stageFxRef.current;
      for (let i = 0; i < fx.eqBars.length; i++) {
        fx.eqBars[i] = Math.min(1, 0.35 + Math.random() * (isStrong ? 0.65 : 0.45));
      }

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
      const fx = stageFxRef.current;
      const color = tier === 'perfect' ? '#facc15' : tier === 'great' ? '#e879f9' : tier === 'ok' ? '#22d3ee' : '#fb7185';
      fx.shockRing = 1;
      fx.shockColor = color;
      for (let i = 0; i < (tier === 'perfect' ? 20 : 10); i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2 + Math.random() * 5;
        fx.bursts.push({
          x: fx.width / 2,
          y: fx.height * 0.44,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 28,
          maxLife: 28,
          color,
          size: 2 + Math.random() * 3.5,
        });
      }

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

  const wordQueueRef = useRef<string[]>([]);
  const savedRunRef = useRef(false);
  const [misses, setMisses] = useState(0);

  const pickNextWord = useCallback((exclude?: string) => {
    if (wordQueueRef.current.length === 0) {
      wordQueueRef.current = buildUniqueQueue(BEAT_WORDS, BEAT_WORDS.length).filter((w) => w !== exclude);
    }
    return wordQueueRef.current.shift() || 'pulse';
  }, []);

  const startGame = () => {
    getAudio();
    beatStartRef.current = performance.now();
    lastBeatIndexRef.current = -1;
    stageFxRef.current.bursts = [];
    wordQueueRef.current = buildUniqueQueue(BEAT_WORDS, BEAT_WORDS.length);
    savedRunRef.current = false;
    setMisses(0);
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

  // 60FPS Canvas Stage: Synthwave Grid Highway + Audio-Reactive EQ + DJ Performer Avatar + Beat Notes
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = stageRef.current;
    if (!canvas || !container) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 500;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      stageFxRef.current.width = w;
      stageFxRef.current.height = h;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let rafId = 0;
    const tick = (now: number) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const st = stateRef.current;
      const fx = stageFxRef.current;
      const { width: w, height: h } = fx;

      const beatMs = 60000 / st.bpm;
      const elapsed = st.status === 'playing' ? now - beatStartRef.current : now;
      const beatIdx = Math.floor(elapsed / beatMs);
      const phase = (elapsed % beatMs) / beatMs;

      if (st.status === 'playing' && beatIdx > lastBeatIndexRef.current) {
        lastBeatIndexRef.current = beatIdx;
        triggerBeatDrum(beatIdx % 2 === 0);
      }

      ctx.clearRect(0, 0, w, h);

      // 1. Synthwave Sun + Perspective Cyber Highway (lower half)
      const horizonY = h * 0.56;
      const sunGrad = ctx.createRadialGradient(w / 2, horizonY, 10, w / 2, horizonY, 160);
      sunGrad.addColorStop(0, 'rgba(217, 70, 239, 0.35)');
      sunGrad.addColorStop(0.6, 'rgba(79, 141, 253, 0.14)');
      sunGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, w, h);

      // Equalizer Bars behind Horizon
      const barCount = fx.eqBars.length;
      const barSpan = Math.min(w * 0.85, 720);
      const startX = (w - barSpan) / 2;
      const barW = barSpan / barCount;
      for (let i = 0; i < barCount; i++) {
        fx.eqBars[i] = Math.max(0.08, fx.eqBars[i] * 0.93);
        const bh = fx.eqBars[i] * 92;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(232, 121, 249, 0.25)' : 'rgba(34, 211, 238, 0.25)';
        ctx.fillRect(startX + i * barW + 2, horizonY - bh, Math.max(3, barW - 4), bh);
      }

      // Perspective Highway Lines
      ctx.strokeStyle = 'rgba(217, 70, 239, 0.28)';
      ctx.lineWidth = 1.2;
      for (let i = -6; i <= 6; i++) {
        ctx.beginPath();
        ctx.moveTo(w / 2 + i * 24, horizonY);
        ctx.lineTo(w / 2 + i * 165, h);
        ctx.stroke();
      }
      for (let row = 0; row < 6; row++) {
        const z = ((row / 6) + phase * (1 / 6)) % 1;
        const y = horizonY + Math.pow(z, 1.8) * (h - horizonY);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // 2. Animated Synth Performer / Holo-Avatar (Bottom Stage)
      const djY = h - 42 - Math.abs(Math.sin(phase * Math.PI)) * 9;
      ctx.save();
      ctx.translate(w / 2, djY);
      // Turntable Glow
      ctx.fillStyle = 'rgba(34, 211, 238, 0.16)';
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 14, 64, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Performer Head + Neon Headphones
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, -14, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glowing Headphone Cups + Visor
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(-10, -17, 20, 4);
      ctx.fillStyle = '#e879f9';
      ctx.beginPath();
      ctx.arc(-16, -14, 5, 0, Math.PI * 2);
      ctx.arc(16, -14, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3. Converging Beat Receptor Bars + Hit Ring (Center Stage)
      if (st.status === 'playing') {
        const receptorY = h * 0.44;
        const span = Math.min(w * 0.72, 520);
        const cx = w / 2;

        // Track rail
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - span / 2, receptorY);
        ctx.lineTo(cx + span / 2, receptorY);
        ctx.stroke();

        // Approaching Neon Beat Markers (Left & Right)
        const offset = (1 - phase) * (span / 2);
        for (const sign of [-1, 1]) {
          const nx = cx + sign * offset;
          ctx.beginPath();
          ctx.arc(nx, receptorY, 7, 0, Math.PI * 2);
          ctx.fillStyle = sign === -1 ? '#e879f9' : '#22d3ee';
          ctx.fill();
        }

        // Central Receptor Target
        const beatWindow = Math.min(phase, 1 - phase) < 0.22;
        ctx.beginPath();
        ctx.arc(cx, receptorY, beatWindow ? 20 : 16, 0, Math.PI * 2);
        ctx.strokeStyle = beatWindow ? '#facc15' : 'rgba(255,255,255,0.35)';
        ctx.lineWidth = beatWindow ? 3 : 1.8;
        ctx.stroke();

        if (fx.shockRing > 0.05) {
          ctx.save();
          ctx.globalAlpha = fx.shockRing;
          ctx.strokeStyle = fx.shockColor;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(cx, receptorY, 18 + (1 - fx.shockRing) * 44, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          fx.shockRing *= 0.88;
        }
      }

      // 4. Hit Spark Particles
      for (let i = fx.bursts.length - 1; i >= 0; i--) {
        const p = fx.bursts[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 1;
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        if (p.life <= 0) fx.bursts.splice(i, 1);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [triggerBeatDrum]);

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
        setMisses((m) => m + 1);
        triggerKeyTone('miss');
        setJudgement({ label: 'MISS', color: 'text-rose-400', id: Date.now() });
        return;
      }

      const beatMs = 60000 / stateRef.current.bpm;
      const phase = ((performance.now() - beatStartRef.current) % beatMs) / beatMs;
      const distFromBeat = Math.min(phase, 1 - phase);

      let tier: 'perfect' | 'great' | 'ok' = 'ok';
      let pts = 25;
      if (distFromBeat <= 0.14) {
        tier = 'perfect';
        pts = 60;
        setPerfectHits((p) => p + 1);
        setJudgement({ label: 'PERFECT', color: 'text-amber-300', id: Date.now() });
      } else if (distFromBeat <= 0.27) {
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

  useEffect(() => {
    return () => {
      audioCtxRef.current?.close?.().catch(() => {});
    };
  }, []);

  const accuracy = totalHits + misses > 0 ? Math.round((totalHits / (totalHits + misses)) * 100) : 100;
  const wpm = Math.round(totalHits / 5);

  useEffect(() => {
    if (status !== 'gameover' || savedRunRef.current) return;
    savedRunRef.current = true;
    recordGameSession({
      gameId: 'rhythm-typer',
      wpm,
      accuracy,
      errors: misses,
      durationMs: 60000,
    });
  }, [status, wpm, accuracy, misses]);

  const multiplier = Math.min(4, 1 + Math.floor(combo / 8));
  const perfectRate = totalHits > 0 ? Math.round((perfectHits / totalHits) * 100) : 100;

  return (
    <div className="relative flex h-full w-full select-none flex-col overflow-hidden bg-[#04030c] font-sans text-slate-100">
      {/* Top HUD */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#060412]/90 px-4 py-3 pr-36 sm:pl-6 sm:pr-44 lg:pr-32">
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

      {/* Main 60fps Stage */}
      <div ref={stageRef} className="relative z-10 flex flex-1 flex-col items-center justify-center overflow-hidden px-6">
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

        {status === 'playing' && (
          <div className="relative z-20 flex flex-col items-center -mt-20 sm:-mt-28">
            <div className="mb-4 h-7">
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

            <div className="flex flex-wrap justify-center gap-1 rounded-2xl border border-white/10 bg-[#050312]/75 px-6 py-4 font-code text-4xl font-black tracking-[0.12em] backdrop-blur-md sm:text-6xl">
              {currentWord.split('').map((char, idx) => {
                const done = idx < typedIndex;
                const active = idx === typedIndex;
                return (
                  <span
                    key={idx}
                    className={`rounded-md px-1 transition-all duration-75 ${
                      done
                        ? 'text-fuchsia-300 drop-shadow-[0_0_12px_rgba(232,121,249,0.8)]'
                        : active
                          ? 'scale-110 border-b-4 border-cyan-400 text-white'
                          : 'text-slate-500'
                    }`}
                  >
                    {char.toUpperCase()}
                  </span>
                );
              })}
            </div>

            <p className="mt-24 font-code text-xs uppercase tracking-[0.22em] text-slate-400">
              Sync keystrokes with the beat ring · Words Cleared: {wordsDone}
            </p>
          </div>
        )}
      </div>

      {/* Idle / Gameover Overlay */}
      <AnimatePresence>
        {status !== 'playing' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-[#04030c]/88 p-4 backdrop-blur-lg"
          >
            <div className="w-full max-w-lg rounded-3xl border border-fuchsia-500/30 bg-[#090617]/95 p-8 text-center shadow-2xl">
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
                    Ride the neon synthwave highway and strike keys on the beat pulse to charge <strong>4x multipliers</strong>.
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
                  <div className="my-6 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center font-code">
                    <div className="rounded-xl border border-white/10 bg-[#04030c] p-3">
                      <p className="text-[10px] uppercase text-slate-500">WPM</p>
                      <p className="mt-1 text-xl font-bold text-white">{wpm}</p>
                    </div>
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
