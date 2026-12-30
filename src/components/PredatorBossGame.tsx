"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Flame, Play, RotateCcw, Shield, Sparkles, Skull, Trophy, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMechanicalSound } from '@/hooks/useMechanicalSound';

interface BossConfig {
  id: number;
  name: string;
  subtitle: string;
  maxHp: number;
  accent: string;
  spawnMs: number;
  speed: number;
  words: string[];
}

const BOSS_PHASES: BossConfig[] = [
  {
    id: 1,
    name: 'Orc Disaster',
    subtitle: 'Phase I · Abyssal Starvation',
    maxHp: 550,
    accent: '#00d4b8',
    spawnMs: 2500,
    speed: 6.2,
    words: [
      'predator', 'absorb', 'magicule', 'slime', 'tempest', 'gluttony',
      'clean', 'focus', 'shield', 'strike', 'burst', 'rhythm', 'velocity',
      'devour', 'resolve', 'spark', 'vector', 'pulse'
    ],
  },
  {
    id: 2,
    name: 'Sky Leviathan Charybdis',
    subtitle: 'Phase II · Magic Jamming Storm',
    maxHp: 850,
    accent: '#4f8dfd',
    spawnMs: 2200,
    speed: 7.4,
    words: [
      'megiddo', 'raphael', 'vortex', 'barrier', 'gravity', 'quantize',
      'override', 'pipeline', 'compile', 'protocol', 'parallel', 'ascend',
      'blackflame', 'tempest_core', 'sync_node', 'zero_drift'
    ],
  },
  {
    id: 3,
    name: 'Demon Lord Awakened',
    subtitle: 'Phase III · Harvest Festival Climax',
    maxHp: 1150,
    accent: '#c084fc',
    spawnMs: 2000,
    speed: 8.3,
    words: [
      'azathoth()', 'uriel_guard', 'beelzebuth', 'covenant', 'true_dragon',
      'const_sage', 'void_consume', 'thought_accel', 'infinite_prison',
      'quantum_leap', 'soul_corridor', 'absolute_end', 'precision_99'
    ],
  },
];

interface ThreatWord {
  id: number;
  text: string;
  x: number; // percentage 12..82
  y: number; // percentage 12..82
  isSpecial?: boolean;
}

export default function PredatorBossGame() {
  const [status, setStatus] = useState<'idle' | 'playing' | 'phase_clear' | 'victory' | 'gameover'>('idle');
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [bossHp, setBossHp] = useState(BOSS_PHASES[0].maxHp);
  const [playerHp, setPlayerHp] = useState(100);
  const [stomachGauge, setStomachGauge] = useState(35); // Predator Stomach 0..100
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [devouredCount, setDevouredCount] = useState(0);
  const [greatSageTip, setGreatSageTip] = useState('Notice: Type any falling threat word to devour magicules.');

  const [threats, setThreats] = useState<ThreatWord[]>([]);
  const [activeTargetId, setActiveTargetId] = useState<number | null>(null);
  const [typedPrefix, setTypedPrefix] = useState('');

  const [slowActiveUntil, setSlowActiveUntil] = useState(0);
  const [barrierUntil, setBarrierUntil] = useState(0);
  const [flameFlash, setFlameFlash] = useState(false);

  const threatIdRef = useRef(1);
  const stateRef = useRef({
    status,
    phaseIndex,
    threats,
    activeTargetId,
    typedPrefix,
    slowActiveUntil,
    barrierUntil,
    combo,
    stomachGauge,
  });

  useEffect(() => {
    stateRef.current = {
      status,
      phaseIndex,
      threats,
      activeTargetId,
      typedPrefix,
      slowActiveUntil,
      barrierUntil,
      combo,
      stomachGauge,
    };
  }, [status, phaseIndex, threats, activeTargetId, typedPrefix, slowActiveUntil, barrierUntil, combo, stomachGauge]);

  const playSound = useMechanicalSound(true);
  const boss = BOSS_PHASES[phaseIndex] ?? BOSS_PHASES[0];

  const startPhase = useCallback((idx: number, resetPlayer = false) => {
    const cfg = BOSS_PHASES[idx] ?? BOSS_PHASES[0];
    setPhaseIndex(idx);
    setBossHp(cfg.maxHp);
    setThreats([]);
    setActiveTargetId(null);
    setTypedPrefix('');
    if (resetPlayer) {
      setPlayerHp(100);
      setStomachGauge(35);
      setScore(0);
      setCombo(0);
      setDevouredCount(0);
      setSlowActiveUntil(0);
      setBarrierUntil(0);
    }
    setGreatSageTip(`Notice: ${cfg.name} engaged. Type falling threats to feed Predator.`);
    setStatus('playing');
    playSound('space');
  }, [playSound]);

  // Trigger Rimuru's 3 Unique / Ultimate Powers
  const activateBlackFlame = useCallback(() => {
    if (stateRef.current.status !== 'playing' || stateRef.current.stomachGauge < 40) return;
    const cleared = stateRef.current.threats.length;
    setStomachGauge((g) => Math.max(0, g - 40));
    setFlameFlash(true);
    setTimeout(() => setFlameFlash(false), 320);

    const burstDamage = Math.max(90, cleared * 55 + 75);
    setThreats([]);
    setActiveTargetId(null);
    setTypedPrefix('');
    setDevouredCount((d) => d + cleared);
    setScore((s) => s + burstDamage * 2);
    setGreatSageTip(`Black Flame detonated: ${cleared} threats consumed for ${burstDamage} DMG!`);
    playSound('space');

    setBossHp((hp) => {
      const next = Math.max(0, hp - burstDamage);
      if (next === 0) {
        if (stateRef.current.phaseIndex < BOSS_PHASES.length - 1) {
          setStatus('phase_clear');
        } else {
          setStatus('victory');
        }
      }
      return next;
    });
  }, [playSound]);

  const activateThoughtAccel = useCallback(() => {
    if (stateRef.current.status !== 'playing' || stateRef.current.stomachGauge < 35) return;
    setStomachGauge((g) => Math.max(0, g - 35));
    setSlowActiveUntil(Date.now() + 6500);
    setGreatSageTip('Raphael: Thought Acceleration active — incoming waves slowed 70% for 6.5s.');
    playSound('space');
  }, [playSound]);

  const activateAbsoluteBarrier = useCallback(() => {
    if (stateRef.current.status !== 'playing' || stateRef.current.stomachGauge < 45) return;
    setStomachGauge((g) => Math.max(0, g - 45));
    setBarrierUntil(Date.now() + 5500);
    setPlayerHp((hp) => Math.min(100, hp + 28));
    setGreatSageTip('Uriel: Absolute Barrier active (+28 HP & 5.5s shield).');
    playSound('space');
  }, [playSound]);

  // Spawn & Threat Descent Loop
  useEffect(() => {
    if (status !== 'playing') return;

    const spawnInterval = setInterval(() => {
      const cfg = BOSS_PHASES[stateRef.current.phaseIndex];
      setThreats((prev) => {
        if (prev.length >= 6) return prev;
        const pool = cfg.words;
        const usedFirstChars = new Set(prev.map((t) => t.text[0]));
        const candidates = pool.filter((w) => !usedFirstChars.has(w[0]));
        const chosen = (candidates.length ? candidates : pool)[
          Math.floor(Math.random() * (candidates.length ? candidates : pool).length)
        ];
        const nextThreat: ThreatWord = {
          id: threatIdRef.current++,
          text: chosen,
          x: 12 + Math.random() * 68,
          y: 18,
          isSpecial: Math.random() < 0.22,
        };
        return [...prev, nextThreat];
      });
    }, boss.spawnMs);

    const tickInterval = setInterval(() => {
      const now = Date.now();
      const slowed = now < stateRef.current.slowActiveUntil;
      const shielded = now < stateRef.current.barrierUntil;
      const cfg = BOSS_PHASES[stateRef.current.phaseIndex];
      const deltaY = (cfg.speed * (slowed ? 0.3 : 1)) * 0.14;

      setThreats((prev) => {
        const survivors: ThreatWord[] = [];
        let hits = 0;

        for (const item of prev) {
          const nextY = item.y + deltaY;
          if (nextY >= 84) {
            hits += 1;
            if (stateRef.current.activeTargetId === item.id) {
              setActiveTargetId(null);
              setTypedPrefix('');
            }
          } else {
            survivors.push({ ...item, y: nextY });
          }
        }

        if (hits > 0) {
          if (shielded) {
            setGreatSageTip('Uriel Barrier negated incoming magicule impact!');
          } else {
            playSound('error');
            setCombo(0);
            setPlayerHp((hp) => {
              const nextHp = Math.max(0, hp - hits * 14);
              if (nextHp === 0) setStatus('gameover');
              return nextHp;
            });
          }
        }

        return survivors;
      });
    }, 100);

    return () => {
      clearInterval(spawnInterval);
      clearInterval(tickInterval);
    };
  }, [status, boss.spawnMs, playSound]);

  // Phase clear auto-transition timer
  useEffect(() => {
    if (status !== 'phase_clear') return;
    const nextIdx = phaseIndex + 1;
    setGreatSageTip(`Consumed ${boss.name}! Ascending to ${BOSS_PHASES[nextIdx]?.name}...`);
    const timer = setTimeout(() => {
      startPhase(nextIdx, false);
    }, 2200);
    return () => clearTimeout(timer);
  }, [status, phaseIndex, boss.name, startPhase]);

  // Unified Key Handler (supports hardware keyboard + mobile soft-keyboard synthetic keydown)
  useEffect(() => {
    if (status !== 'playing') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F1') {
        e.preventDefault();
        activateBlackFlame();
        return;
      }
      if (e.key === 'F2') {
        e.preventDefault();
        activateThoughtAccel();
        return;
      }
      if (e.key === 'F3') {
        e.preventDefault();
        activateAbsoluteBarrier();
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Backspace') {
        if (stateRef.current.typedPrefix.length > 0) {
          const trimmed = stateRef.current.typedPrefix.slice(0, -1);
          setTypedPrefix(trimmed);
          if (trimmed.length === 0) setActiveTargetId(null);
        }
        return;
      }

      if (e.key.length !== 1) return;
      const char = e.key;

      const curThreats = stateRef.current.threats;
      let target = curThreats.find((t) => t.id === stateRef.current.activeTargetId);

      if (!target) {
        // Lock onto lowest (most urgent) matching threat word
        const matches = curThreats
          .filter((t) => t.text.startsWith(char))
          .sort((a, b) => b.y - a.y);
        if (matches.length === 0) {
          playSound('error');
          setCombo(0);
          return;
        }
        target = matches[0];
        setActiveTargetId(target.id);
        setTypedPrefix(char);
        playSound('normal');
      } else {
        const expected = target.text[stateRef.current.typedPrefix.length];
        if (char !== expected) {
          playSound('error');
          setCombo(0);
          return;
        }
        const nextTyped = stateRef.current.typedPrefix + char;
        setTypedPrefix(nextTyped);
        playSound('normal');

        if (nextTyped.length === target.text.length) {
          // Devour complete!
          const devouredId = target.id;
          const isSpecial = target.isSpecial;
          const wordBonus = target.text.length * 8;
          const nextCombo = stateRef.current.combo + 1;
          const isAccelerated = Date.now() < stateRef.current.slowActiveUntil;
          const dmg = Math.round(wordBonus * (1 + Math.min(nextCombo, 15) * 0.05) * (isAccelerated ? 1.5 : 1));

          setThreats((prev) => prev.filter((t) => t.id !== devouredId));
          setActiveTargetId(null);
          setTypedPrefix('');
          setCombo(nextCombo);
          setDevouredCount((d) => d + 1);
          setScore((s) => s + dmg * 3);
          setStomachGauge((g) => Math.min(100, g + (isSpecial ? 24 : 12)));
          playSound('space');

          setBossHp((hp) => {
            const nextHp = Math.max(0, hp - dmg);
            if (nextHp === 0) {
              if (stateRef.current.phaseIndex < BOSS_PHASES.length - 1) {
                setStatus('phase_clear');
              } else {
                setStatus('victory');
              }
            }
            return nextHp;
          });
          return;
        }
      }

      if (target && char.length === 1 && target.text.length === 1 && target.text === char) {
        setThreats((prev) => prev.filter((t) => t.id !== target!.id));
        setActiveTargetId(null);
        setTypedPrefix('');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, playSound, activateBlackFlame, activateThoughtAccel, activateAbsoluteBarrier]);

  const now = Date.now();
  const isSlowed = now < slowActiveUntil;
  const isShielded = now < barrierUntil;
  const bossPct = useMemo(() => Math.round((bossHp / boss.maxHp) * 100), [bossHp, boss.maxHp]);

  return (
    <div className="relative flex h-full w-full select-none flex-col overflow-hidden bg-[#03050c] font-sans text-slate-100">
      {/* Ambient Magicule Backdrop */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          background: isSlowed
            ? 'radial-gradient(circle at 50% 40%, rgba(79,141,253,0.18), transparent 65%)'
            : 'radial-gradient(circle at 50% 25%, rgba(168,85,247,0.14), transparent 60%)',
        }}
      />

      {flameFlash && (
        <motion.div
          initial={{ opacity: 0.7 }}
          animate={{ opacity: 0 }}
          className="pointer-events-none absolute inset-0 z-40 bg-gradient-to-t from-purple-700/40 via-rose-600/20 to-transparent"
        />
      )}

      {/* Top HUD (with right clearance for global Exit & mobile Keyboard buttons) */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#040711]/90 px-4 py-3 pr-36 sm:px-6 lg:pr-32">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/15 text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.2)]">
            <Brain className="h-5 w-5" />
          </div>
          <div>
            <p className="font-code text-[10px] uppercase tracking-[0.2em] text-cyan-400">
              {boss.subtitle}
            </p>
            <h2 className="text-base font-bold text-white sm:text-lg">{boss.name}</h2>
          </div>
        </div>

        {/* Boss HP Bar */}
        <div className="min-w-[180px] flex-1 max-w-md">
          <div className="mb-1 flex justify-between font-code text-[11px] text-slate-400">
            <span>BOSS HP</span>
            <span className="text-white">{bossHp} / {boss.maxHp}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="h-full rounded-full transition-all duration-200"
              style={{ width: `${bossPct}%`, backgroundColor: boss.accent }}
            />
          </div>
        </div>

        {/* Player Metrics */}
        <div className="flex items-center gap-4 font-code text-xs">
          <div>
            <span className="text-slate-500">VESSEL </span>
            <span className={playerHp <= 30 ? 'font-bold text-rose-400' : 'font-bold text-emerald-400'}>
              {playerHp}%
            </span>
          </div>
          <div>
            <span className="text-slate-500">COMBO </span>
            <span className="font-bold text-amber-300">{combo}x</span>
          </div>
          <div>
            <span className="text-slate-500">SCORE </span>
            <span className="font-bold text-white">{score}</span>
          </div>
        </div>
      </div>

      {/* Great Sage Analysis Banner */}
      <div className="relative z-20 flex items-center justify-center gap-2 border-b border-white/[0.05] bg-[#060b18]/80 px-4 py-1.5 text-center font-code text-[11px] text-cyan-300/90">
        <Sparkles className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
        <span className="truncate">{greatSageTip}</span>
      </div>

      {/* Battle Arena */}
      <div className="relative flex-1 overflow-hidden">
        {/* Rimuru Core Emblem at bottom center */}
        <div className="pointer-events-none absolute bottom-20 left-1/2 -translate-x-1/2 flex flex-col items-center">
          <div
            className={`flex h-16 w-16 items-center justify-center rounded-full border-2 transition-all duration-300 ${
              isShielded
                ? 'border-cyan-300 bg-cyan-500/25 shadow-[0_0_40px_rgba(34,211,238,0.65)] scale-110'
                : 'border-[#4f8dfd]/60 bg-[#4f8dfd]/20 shadow-[0_0_30px_rgba(79,141,253,0.35)]'
            }`}
          >
            <span className="font-code text-[11px] font-bold uppercase tracking-wider text-cyan-200">
              {isShielded ? 'URIEL' : 'SLIME'}
            </span>
          </div>
        </div>

        {/* Descending Enemy Words */}
        {status === 'playing' &&
          threats.map((threat) => {
            const isLocked = threat.id === activeTargetId;
            const matchedLen = isLocked ? typedPrefix.length : 0;

            return (
              <div
                key={threat.id}
                style={{ left: `${threat.x}%`, top: `${threat.y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-xl border px-3.5 py-2 font-code text-sm font-bold shadow-xl backdrop-blur-md transition-transform ${
                  isLocked
                    ? 'z-30 scale-110 border-cyan-400 bg-[#071526]/95 shadow-[0_0_24px_rgba(34,211,238,0.45)]'
                    : threat.isSpecial
                      ? 'z-20 border-purple-400/50 bg-[#140a24]/90 text-purple-200'
                      : 'z-10 border-white/15 bg-[#060b16]/90 text-slate-200'
                }`}
              >
                {threat.isSpecial && (
                  <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-purple-400" />
                )}
                <span className="text-emerald-400">{threat.text.slice(0, matchedLen)}</span>
                <span className={isLocked ? 'text-cyan-300 underline' : 'text-white'}>
                  {threat.text.slice(matchedLen)}
                </span>
              </div>
            );
          })}
      </div>

      {/* Bottom Rimuru Predator Stomach & Skills Bar */}
      {status === 'playing' && (
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#040711]/95 px-4 py-3 sm:px-6">
          <div className="flex min-w-[200px] flex-1 max-w-xs items-center gap-3">
            <span className="font-code text-[11px] font-bold uppercase tracking-wider text-purple-300">
              Stomach {stomachGauge}%
            </span>
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#4f8dfd] via-purple-500 to-fuchsia-400 transition-all duration-200"
                style={{ width: `${stomachGauge}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={stomachGauge < 40}
              onClick={activateBlackFlame}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-code text-xs font-semibold transition ${
                stomachGauge >= 40
                  ? 'border-rose-400/50 bg-rose-500/20 text-rose-200 hover:bg-rose-500/35'
                  : 'cursor-not-allowed border-white/10 bg-white/[0.03] text-slate-600'
              }`}
            >
              <Flame className="h-3.5 w-3.5" />
              Black Flame [F1]
            </button>

            <button
              type="button"
              disabled={stomachGauge < 35}
              onClick={activateThoughtAccel}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-code text-xs font-semibold transition ${
                stomachGauge >= 35
                  ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200 hover:bg-cyan-500/35'
                  : 'cursor-not-allowed border-white/10 bg-white/[0.03] text-slate-600'
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              Thought Accel [F2]
            </button>

            <button
              type="button"
              disabled={stomachGauge < 45}
              onClick={activateAbsoluteBarrier}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-code text-xs font-semibold transition ${
                stomachGauge >= 45
                  ? 'border-purple-400/50 bg-purple-500/20 text-purple-200 hover:bg-purple-500/35'
                  : 'cursor-not-allowed border-white/10 bg-white/[0.03] text-slate-600'
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              Uriel Shield [F3]
            </button>
          </div>
        </div>
      )}

      {/* Idle / Phase Clear / GameOver / Victory Overlays */}
      <AnimatePresence>
        {status !== 'playing' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-[#03050c]/92 p-4 backdrop-blur-xl"
          >
            <div className="w-full max-w-xl rounded-3xl border border-purple-500/30 bg-[#060b18] p-8 text-center shadow-2xl">
              {status === 'idle' && (
                <>
                  <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-purple-400/35 bg-purple-500/15 text-purple-300">
                    <Sparkles className="h-8 w-8" />
                  </div>
                  <p className="font-code text-xs uppercase tracking-[0.25em] text-cyan-400">
                    Ultimate Skill Raid
                  </p>
                  <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-5xl">
                    PREDATOR BOSS
                  </h1>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-400">
                    Devour descending threat strings to feed your Stomach Gauge and unleash <strong className="text-slate-200">Black Flame</strong>, <strong className="text-cyan-300">Thought Acceleration</strong>, and <strong className="text-purple-300">Absolute Barrier</strong> across 3 boss phases.
                  </p>
                  <Button
                    onClick={() => startPhase(0, true)}
                    className="mt-8 w-full max-w-xs py-6 text-base font-bold"
                  >
                    <Play className="mr-2 h-5 w-5 fill-current" />
                    AWAKEN PREDATOR
                  </Button>
                </>
              )}

              {status === 'phase_clear' && (
                <>
                  <Sparkles className="mx-auto mb-4 h-12 w-12 text-cyan-400 animate-spin" />
                  <h2 className="text-3xl font-black text-white">PHASE DEVOURED</h2>
                  <p className="mt-2 text-sm text-cyan-300">
                    Great Sage: Absorbing boss skills... preparing next threat phase.
                  </p>
                </>
              )}

              {(status === 'victory' || status === 'gameover') && (
                <>
                  {status === 'victory' ? (
                    <Trophy className="mx-auto mb-4 h-14 w-14 text-amber-400" />
                  ) : (
                    <Skull className="mx-auto mb-4 h-14 w-14 text-rose-500" />
                  )}
                  <h2 className="text-3xl font-black uppercase text-white sm:text-4xl">
                    {status === 'victory' ? 'HARVEST FESTIVAL COMPLETE' : 'VESSEL DEPLETED'}
                  </h2>
                  <p className="mt-2 text-sm text-slate-400">
                    {status === 'victory'
                      ? 'All 3 boss entities consumed. Raphael Core ascended.'
                      : 'Keep feeding Predator and fire Uriel Shield before impacts land.'}
                  </p>

                  <div className="my-6 grid grid-cols-2 gap-3 text-center font-code">
                    <div className="rounded-xl border border-white/10 bg-[#03050c] p-4">
                      <p className="text-[10px] uppercase text-slate-500">Total Score</p>
                      <p className="mt-1 text-2xl font-bold text-cyan-400">{score}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[#03050c] p-4">
                      <p className="text-[10px] uppercase text-slate-500">Words Devoured</p>
                      <p className="mt-1 text-2xl font-bold text-purple-300">{devouredCount}</p>
                    </div>
                  </div>

                  <Button onClick={() => startPhase(0, true)} className="w-full max-w-xs">
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Re-challenge Raid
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
