"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Flame, Play, RotateCcw, Shield, Sparkles, Skull, Trophy, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMechanicalSound } from '@/hooks/useMechanicalSound';
import { recordGameSession } from '@/lib/recordGameSession';

interface BossConfig {
  id: number;
  name: string;
  subtitle: string;
  maxHp: number;
  accent: string;
  glowRgb: string;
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
    glowRgb: '0, 212, 184',
    spawnMs: 2500,
    speed: 6.2,
    words: [
      'predator', 'absorb', 'magicule', 'slime', 'tempest', 'gluttony',
      'clean', 'focus', 'shield', 'strike', 'burst', 'rhythm', 'velocity',
      'devour', 'resolve', 'spark', 'vector', 'pulse', 'aura', 'blade',
      'forge', 'sprint', 'orbit', 'crystal', 'cadence', 'precision', 'guard'
    ],
  },
  {
    id: 2,
    name: 'Sky Leviathan Charybdis',
    subtitle: 'Phase II · Magic Jamming Storm',
    maxHp: 850,
    accent: '#4f8dfd',
    glowRgb: '79, 141, 253',
    spawnMs: 2200,
    speed: 7.4,
    words: [
      'megiddo', 'raphael', 'vortex', 'barrier', 'gravity', 'quantize',
      'override', 'pipeline', 'compile', 'protocol', 'parallel', 'ascend',
      'blackflame', 'tempest_core', 'sync_node', 'zero_drift', 'telemetry',
      'starlight', 'storm_wall', 'crimson', 'horizon', 'cipher', 'cascade'
    ],
  },
  {
    id: 3,
    name: 'Demon Lord Awakened',
    subtitle: 'Phase III · Harvest Festival Climax',
    maxHp: 1150,
    accent: '#c084fc',
    glowRgb: '192, 132, 252',
    spawnMs: 2000,
    speed: 8.3,
    words: [
      'azathoth()', 'uriel_guard', 'beelzebuth', 'covenant', 'true_dragon',
      'const_sage', 'void_consume', 'thought_accel', 'infinite_prison',
      'quantum_leap', 'soul_corridor', 'absolute_end', 'precision_99',
      'harvest_rite', 'dragon_core', 'void_strike', 'raphael_sync', 'astral_arc'
    ],
  },
];

interface ThreatWord {
  id: number;
  text: string;
  x: number; // % 12..82
  y: number; // % 26..80
  isSpecial?: boolean;
}

interface FxParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  pullToHero?: boolean;
}

interface FxBeam {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  life: number;
  maxLife: number;
  width: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export default function PredatorBossGame() {
  const [status, setStatus] = useState<'idle' | 'playing' | 'phase_clear' | 'victory' | 'gameover'>('idle');
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [bossHp, setBossHp] = useState(BOSS_PHASES[0].maxHp);
  const [playerHp, setPlayerHp] = useState(100);
  const [stomachGauge, setStomachGauge] = useState(35);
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

  const arenaRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const threatIdRef = useRef(1);
  const statsRef = useRef({ hits: 0, misses: 0, startTime: 0, saved: false });

  const fxRef = useRef({
    width: 900,
    height: 550,
    particles: [] as FxParticle[],
    beams: [] as FxBeam[],
    floaters: [] as FloatingText[],
    ambient: Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random(),
      speed: 0.0004 + Math.random() * 0.0012,
      size: 1 + Math.random() * 2.2,
    })),
    bossHitFlash: 0,
    screenShake: 0,
    heroRecoil: 0,
    bossAttackPulse: 0,
  });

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

  const spawnBurst = useCallback((px: number, py: number, color: string, count = 18, pullToHero = false) => {
    const fx = fxRef.current;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.5 + Math.random() * 4.5;
      fx.particles.push({
        x: px,
        y: py,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 32 + Math.random() * 18,
        maxLife: 50,
        size: 2 + Math.random() * 3.5,
        color,
        pullToHero,
      });
    }
  }, []);

  // 60FPS HTML5 Canvas Engine: Rimuru Character, Multi-Phase Boss Sprite, Magicule Beams, & Particles
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = arenaRef.current;
    if (!canvas || !container) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 500;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      fxRef.current.width = w;
      fxRef.current.height = h;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let rafId = 0;
    const draw = (time: number) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const fx = fxRef.current;
      const { width: w, height: h } = fx;
      const st = stateRef.current;
      const curBoss = BOSS_PHASES[st.phaseIndex] ?? BOSS_PHASES[0];
      const now = Date.now();
      const slowed = now < st.slowActiveUntil;
      const shielded = now < st.barrierUntil;

      ctx.clearRect(0, 0, w, h);

      ctx.save();
      if (fx.screenShake > 0.2) {
        ctx.translate(
          (Math.random() - 0.5) * fx.screenShake,
          (Math.random() - 0.5) * fx.screenShake
        );
        fx.screenShake *= 0.85;
      }

      // 1. Drifting magicule motes
      for (const m of fx.ambient) {
        m.y -= m.speed * (slowed ? 0.35 : 1);
        if (m.y < -0.05) {
          m.y = 1.05;
          m.x = Math.random();
        }
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.size, 0, Math.PI * 2);
        ctx.fillStyle = slowed ? 'rgba(56, 189, 248, 0.35)' : `rgba(${curBoss.glowRgb}, 0.25)`;
        ctx.fill();
      }

      // 2. Boss Entity (Top Center)
      const bx = w / 2;
      const by = Math.min(84, h * 0.16) + Math.sin(time * 0.0024) * 5;
      const hitShift = fx.bossHitFlash > 0 ? Math.sin(time * 0.25) * 4 : 0;

      ctx.save();
      ctx.translate(bx + hitShift, by);

      // Rotating Boss Magic Circle
      ctx.save();
      ctx.rotate(time * 0.0008 * (st.phaseIndex + 1));
      ctx.strokeStyle = fx.bossHitFlash > 0 ? 'rgba(255,255,255,0.8)' : `rgba(${curBoss.glowRgb}, 0.38)`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Orbiting 4 Boss Core Nodes
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 48, Math.sin(a) * 48, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = curBoss.accent;
        ctx.fill();
      }
      ctx.restore();

      // Boss Body Silhouette by Phase
      const bossGrad = ctx.createRadialGradient(0, -6, 6, 0, 0, 34);
      bossGrad.addColorStop(0, fx.bossHitFlash > 0 ? '#ffffff' : curBoss.accent);
      bossGrad.addColorStop(1, '#090d1a');

      ctx.fillStyle = bossGrad;
      ctx.strokeStyle = curBoss.accent;
      ctx.lineWidth = 2;

      if (curBoss.id === 1) {
        // Orc Disaster horned armored crest
        ctx.beginPath();
        ctx.moveTo(-28, 12);
        ctx.lineTo(-22, -22);
        ctx.lineTo(-10, -14);
        ctx.lineTo(0, -28);
        ctx.lineTo(10, -14);
        ctx.lineTo(22, -22);
        ctx.lineTo(28, 12);
        ctx.lineTo(0, 26);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (curBoss.id === 2) {
        // Charybdis winged leviathan crest
        ctx.beginPath();
        ctx.moveTo(0, -26);
        ctx.lineTo(36, -6);
        ctx.lineTo(18, 22);
        ctx.lineTo(0, 14);
        ctx.lineTo(-18, 22);
        ctx.lineTo(-36, -6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        // Awakened Demon Lord radiant crown
        ctx.beginPath();
        for (let p = 0; p < 8; p++) {
          const r = p % 2 === 0 ? 32 : 16;
          const a = (p * Math.PI) / 4 - Math.PI / 2;
          if (p === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Glowing Boss Eyes
      ctx.fillStyle = fx.bossAttackPulse > 0 ? '#fb7185' : '#ffffff';
      ctx.beginPath();
      ctx.ellipse(-9, -2, 4, 2.2, 0.2, 0, Math.PI * 2);
      ctx.ellipse(9, -2, 4, 2.2, -0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      if (fx.bossHitFlash > 0) fx.bossHitFlash -= 1;
      if (fx.bossAttackPulse > 0) fx.bossAttackPulse -= 1;

      // 3. Rimuru Slime / Tempest Hero Character (Bottom Center)
      const hx = w / 2;
      const hy = h - 46 - fx.heroRecoil * 6 + Math.sin(time * 0.004) * 3;
      if (fx.heroRecoil > 0) fx.heroRecoil *= 0.82;

      ctx.save();
      ctx.translate(hx, hy);

      // Uriel Absolute Barrier Hex Shield
      if (shielded) {
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.85)';
        ctx.fillStyle = 'rgba(34, 211, 238, 0.1)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3 + time * 0.001;
          const rx = Math.cos(a) * 44;
          const ry = Math.sin(a) * 44;
          if (i === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Predator Swirling Orbit Ring when Stomach >= 40
      if (st.stomachGauge >= 40) {
        ctx.save();
        ctx.rotate(-time * 0.003);
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.7)';
        ctx.lineWidth = 2;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, 34, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Translucent Slime Dome Body
      const slimeGrad = ctx.createRadialGradient(-6, -8, 4, 0, 2, 28);
      slimeGrad.addColorStop(0, '#67e8f9');
      slimeGrad.addColorStop(0.55, '#3b82f6');
      slimeGrad.addColorStop(1, '#1e3a8a');

      ctx.fillStyle = slimeGrad;
      ctx.strokeStyle = 'rgba(165, 243, 252, 0.9)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-26, 12);
      ctx.quadraticCurveTo(-28, -20, 0, -22);
      ctx.quadraticCurveTo(28, -20, 26, 12);
      ctx.quadraticCurveTo(0, 18, -26, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Specular slime shine + fierce golden-slit Rimuru aura eyes
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.ellipse(-9, -11, 5, 2.5, -0.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-10, -1);
      ctx.lineTo(-4, 1);
      ctx.moveTo(4, 1);
      ctx.lineTo(10, -1);
      ctx.stroke();

      ctx.restore();

      // 4. Magicule Beams (Hero -> Threat / Boss)
      for (let i = fx.beams.length - 1; i >= 0; i--) {
        const b = fx.beams[i];
        const alpha = b.life / b.maxLife;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = b.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = b.width * alpha;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1, (b.width * alpha) / 3);
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();
        ctx.restore();

        b.life -= 1;
        if (b.life <= 0) fx.beams.splice(i, 1);
      }

      // 5. Devour Absorb / Explosion Particles
      for (let i = fx.particles.length - 1; i >= 0; i--) {
        const p = fx.particles[i];
        if (p.pullToHero) {
          p.vx += (hx - p.x) * 0.015;
          p.vy += (hy - p.y) * 0.015;
          p.vx *= 0.88;
          p.vy *= 0.88;
        }
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 1;

        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (p.life <= 0) fx.particles.splice(i, 1);
      }

      // 6. Floating Damage & Devour Text
      for (let i = fx.floaters.length - 1; i >= 0; i--) {
        const f = fx.floaters[i];
        f.y += f.vy;
        f.life -= 1;
        const alpha = Math.max(0, f.life / f.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '800 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
        if (f.life <= 0) fx.floaters.splice(i, 1);
      }

      ctx.restore();
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [spawnBurst]);

  const startPhase = useCallback((idx: number, resetPlayer = false) => {
    const cfg = BOSS_PHASES[idx] ?? BOSS_PHASES[0];
    setPhaseIndex(idx);
    setBossHp(cfg.maxHp);
    setThreats([]);
    setActiveTargetId(null);
    setTypedPrefix('');
    fxRef.current.particles = [];
    fxRef.current.beams = [];
    fxRef.current.floaters = [];
    if (resetPlayer) {
      statsRef.current = { hits: 0, misses: 0, startTime: Date.now(), saved: false };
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

  const activateBlackFlame = useCallback(() => {
    if (stateRef.current.status !== 'playing' || stateRef.current.stomachGauge < 40) return;
    const fx = fxRef.current;
    const cleared = stateRef.current.threats.length;
    setStomachGauge((g) => Math.max(0, g - 40));
    setFlameFlash(true);
    setTimeout(() => setFlameFlash(false), 320);

    const burstDamage = Math.max(90, cleared * 55 + 75);
    fx.bossHitFlash = 14;
    fx.screenShake = 14;
    fx.heroRecoil = 1.6;
    spawnBurst(fx.width / 2, fx.height * 0.16, '#fb7185', 36);
    fx.floaters.push({
      x: fx.width / 2,
      y: fx.height * 0.22,
      vy: -1.1,
      text: `BLACK FLAME -${burstDamage} HP!`,
      color: '#fda4af',
      life: 52,
      maxLife: 52,
    });

    setThreats([]);
    setActiveTargetId(null);
    setTypedPrefix('');
    setDevouredCount((d) => d + cleared);
    setScore((s) => s + burstDamage * 2);
    setGreatSageTip(`Black Flame detonated: ${cleared} threats consumed for ${burstDamage} DMG!`);
    playSound('space');

    setBossHp((hp) => Math.max(0, hp - burstDamage));
  }, [playSound, spawnBurst]);

  const activateThoughtAccel = useCallback(() => {
    if (stateRef.current.status !== 'playing' || stateRef.current.stomachGauge < 35) return;
    const fx = fxRef.current;
    setStomachGauge((g) => Math.max(0, g - 35));
    setSlowActiveUntil(Date.now() + 6500);
    spawnBurst(fx.width / 2, fx.height - 46, '#38bdf8', 22);
    setGreatSageTip('Raphael: Thought Acceleration active — incoming waves slowed 70% for 6.5s.');
    playSound('space');
  }, [playSound, spawnBurst]);

  const activateAbsoluteBarrier = useCallback(() => {
    if (stateRef.current.status !== 'playing' || stateRef.current.stomachGauge < 45) return;
    const fx = fxRef.current;
    setStomachGauge((g) => Math.max(0, g - 45));
    setBarrierUntil(Date.now() + 5500);
    setPlayerHp((hp) => Math.min(100, hp + 28));
    spawnBurst(fx.width / 2, fx.height - 46, '#c084fc', 26);
    setGreatSageTip('Uriel: Absolute Barrier active (+28 HP & 5.5s shield).');
    playSound('space');
  }, [playSound, spawnBurst]);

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
        let xPct = 16 + Math.random() * 68;
        for (let attempt = 0; attempt < 12; attempt++) {
          if (!prev.some((t) => t.y < 42 && Math.abs(t.x - xPct) < 18)) break;
          xPct = 16 + Math.random() * 68;
        }
        const nextThreat: ThreatWord = {
          id: threatIdRef.current++,
          text: chosen,
          x: xPct,
          y: 28,
          isSpecial: Math.random() < 0.25,
        };
        const fx = fxRef.current;
        fx.beams.push({
          x1: fx.width / 2,
          y1: fx.height * 0.16,
          x2: (xPct / 100) * fx.width,
          y2: fx.height * 0.28,
          color: cfg.accent,
          life: 10,
          maxLife: 10,
          width: 3,
        });
        return [...prev, nextThreat];
      });
    }, boss.spawnMs);

    const tickInterval = setInterval(() => {
      const now = Date.now();
      const slowed = now < stateRef.current.slowActiveUntil;
      const shielded = now < stateRef.current.barrierUntil;
      const cfg = BOSS_PHASES[stateRef.current.phaseIndex];
      const deltaY = (cfg.speed * (slowed ? 0.3 : 1)) * 0.13;

      setThreats((prev) => {
        const survivors: ThreatWord[] = [];
        let hits = 0;

        for (const item of prev) {
          const nextY = item.y + deltaY;
          if (nextY >= 80) {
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
          const fx = fxRef.current;
          if (shielded) {
            spawnBurst(fx.width / 2, fx.height - 52, '#22d3ee', 14);
            setGreatSageTip('Uriel Barrier negated incoming magicule impact!');
          } else {
            playSound('error');
            fx.screenShake = 11;
            fx.bossAttackPulse = 10;
            spawnBurst(fx.width / 2, fx.height - 46, '#fb7185', 22);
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
  }, [status, boss.spawnMs, playSound, spawnBurst]);

  // Handle phase clear & victory when bossHp hits 0 cleanly outside state updaters
  useEffect(() => {
    if (status === 'playing' && bossHp <= 0) {
      if (phaseIndex < BOSS_PHASES.length - 1) setStatus('phase_clear');
      else setStatus('victory');
    }
  }, [status, bossHp, phaseIndex]);

  // Persist Predator Boss run on victory or gameover
  useEffect(() => {
    if ((status !== 'victory' && status !== 'gameover') || statsRef.current.saved || statsRef.current.startTime === 0) {
      return;
    }
    statsRef.current.saved = true;
    const durationMs = Math.max(1500, Date.now() - statsRef.current.startTime);
    const { hits, misses } = statsRef.current;
    const acc = Math.round((hits / Math.max(1, hits + misses)) * 100);
    const wpm = Math.round((hits / 5) / (durationMs / 60000));
    recordGameSession({
      gameId: 'predator-boss',
      wpm,
      accuracy: acc,
      errors: misses,
      durationMs,
    });
  }, [status]);

  useEffect(() => {
    if (status !== 'phase_clear') return;
    const nextIdx = phaseIndex + 1;
    setGreatSageTip(`Consumed ${boss.name}! Ascending to ${BOSS_PHASES[nextIdx]?.name}...`);
    const timer = setTimeout(() => {
      startPhase(nextIdx, false);
    }, 2200);
    return () => clearTimeout(timer);
  }, [status, phaseIndex, boss.name, startPhase]);

  useEffect(() => {
    if (status !== 'playing') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F1') { e.preventDefault(); activateBlackFlame(); return; }
      if (e.key === 'F2') { e.preventDefault(); activateThoughtAccel(); return; }
      if (e.key === 'F3') { e.preventDefault(); activateAbsoluteBarrier(); return; }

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
      const fx = fxRef.current;

      const curThreats = stateRef.current.threats;
      let target = curThreats.find((t) => t.id === stateRef.current.activeTargetId);

      if (!target) {
        const matches = curThreats
          .filter((t) => t.text.startsWith(char))
          .sort((a, b) => b.y - a.y);
        if (matches.length === 0) {
          statsRef.current.misses += 1;
          playSound('error');
          setCombo(0);
          return;
        }
        target = matches[0];
        statsRef.current.hits += 1;
        setActiveTargetId(target.id);
        setTypedPrefix(char);
        playSound('normal');
      } else {
        const expected = target.text[stateRef.current.typedPrefix.length];
        if (char !== expected) {
          statsRef.current.misses += 1;
          playSound('error');
          setCombo(0);
          return;
        }
        const nextTyped = stateRef.current.typedPrefix + char;
        setTypedPrefix(nextTyped);
        statsRef.current.hits += 1;
        playSound('normal');

        const tx = (target.x / 100) * fx.width;
        const ty = (target.y / 100) * fx.height;

        if (nextTyped.length === target.text.length) {
          const devouredId = target.id;
          const isSpecial = target.isSpecial;
          const wordBonus = target.text.length * 8;
          const nextCombo = stateRef.current.combo + 1;
          const isAccelerated = Date.now() < stateRef.current.slowActiveUntil;
          const dmg = Math.round(wordBonus * (1 + Math.min(nextCombo, 15) * 0.05) * (isAccelerated ? 1.5 : 1));

          // Strike beam up to boss + pull-back particles into Rimuru!
          fx.beams.push({
            x1: tx,
            y1: ty,
            x2: fx.width / 2,
            y2: fx.height * 0.16,
            color: '#c084fc',
            life: 14,
            maxLife: 14,
            width: 8,
          });
          spawnBurst(tx, ty, isSpecial ? '#c084fc' : '#22d3ee', 16, true);
          fx.bossHitFlash = 9;
          fx.screenShake = 6;
          fx.heroRecoil = 1.1;
          fx.floaters.push({
            x: fx.width / 2 + (Math.random() - 0.5) * 70,
            y: fx.height * 0.18,
            vy: -1.0,
            text: `-${dmg} HP · DEVOURED`,
            color: isSpecial ? '#e879f9' : '#67e8f9',
            life: 44,
            maxLife: 44,
          });

          setThreats((prev) => prev.filter((t) => t.id !== devouredId));
          setActiveTargetId(null);
          setTypedPrefix('');
          setCombo(nextCombo);
          setDevouredCount((d) => d + 1);
          setScore((s) => s + dmg * 3);
          setStomachGauge((g) => Math.min(100, g + (isSpecial ? 24 : 12)));
          playSound('space');

          setBossHp((hp) => Math.max(0, hp - dmg));
          return;
        }
      }

      if (target) {
        const tx = (target.x / 100) * fx.width;
        const ty = (target.y / 100) * fx.height;
        fx.beams.push({
          x1: fx.width / 2,
          y1: fx.height - 52,
          x2: tx,
          y2: ty,
          color: '#38bdf8',
          life: 8,
          maxLife: 8,
          width: 4,
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, playSound, spawnBurst, activateBlackFlame, activateThoughtAccel, activateAbsoluteBarrier]);

  const bossPct = useMemo(() => Math.round((bossHp / boss.maxHp) * 100), [bossHp, boss.maxHp]);

  return (
    <div className="relative flex h-full w-full select-none flex-col overflow-hidden bg-[#03050c] font-sans text-slate-100">
      {flameFlash && (
        <motion.div
          initial={{ opacity: 0.7 }}
          animate={{ opacity: 0 }}
          className="pointer-events-none absolute inset-0 z-40 bg-gradient-to-t from-purple-700/45 via-rose-600/25 to-transparent"
        />
      )}

      {/* Top HUD */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#040711]/90 px-4 py-3 pr-36 sm:pl-6 sm:pr-44 lg:pr-32">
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

      {/* 60FPS Animated Canvas + Threat Words Stage */}
      <div ref={arenaRef} className="relative flex-1 overflow-hidden">
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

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

      {/* Overlays */}
      <AnimatePresence>
        {status !== 'playing' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-[#03050c]/88 p-4 backdrop-blur-lg"
          >
            <div className="w-full max-w-xl rounded-3xl border border-purple-500/30 bg-[#060b18]/95 p-8 text-center shadow-2xl">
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
                    Devour descending threats as <strong className="text-cyan-300">Rimuru</strong> — unleash <strong className="text-rose-300">Black Flame</strong>, <strong className="text-cyan-300">Thought Acceleration</strong>, and <strong className="text-purple-300">Uriel Barrier</strong> against 3 evolving boss lords.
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
                  <Sparkles className="mx-auto mb-4 h-12 w-12 animate-spin text-cyan-400" />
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
