"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bug, CheckCircle2, Play, RotateCcw, SkipForward, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMechanicalSound } from '@/hooks/useMechanicalSound';
import { shuffleArray } from '@/lib/textPool';
import { recordGameSession } from '@/lib/recordGameSession';

interface BugTicket {
  id: string;
  language: string;
  title: string;
  hint: string;
  contextBefore: string[];
  buggyLine: string;
  fixedLine: string;
  contextAfter: string[];
}

const BUG_TICKETS: BugTicket[] = [
  {
    id: 'bug_async_fetch',
    language: 'TypeScript',
    title: 'Unresolved Promise in API Loader',
    hint: 'Add missing await before response.json() call.',
    contextBefore: [
      'export async function getUser(id: string) {',
      '  const res = await fetch(`/api/users/${id}`);',
    ],
    buggyLine: '  const data = res.json();',
    fixedLine: 'const data = await res.json();',
    contextAfter: ['  return data;', '}'],
  },
  {
    id: 'bug_strict_eq',
    language: 'TypeScript',
    title: 'Accidental Assignment in Guard',
    hint: 'Replace = with strict === comparison.',
    contextBefore: ['function isMastered(acc: number): boolean {'],
    buggyLine: '  if (acc = 100) return true;',
    fixedLine: 'if (acc === 100) return true;',
    contextAfter: ['  return acc >= 97;', '}'],
  },
  {
    id: 'bug_off_by_one',
    language: 'JavaScript',
    title: 'Array Index Out-of-Bounds Loop',
    hint: 'Change <= to < to prevent undefined tail read.',
    contextBefore: ['function sumWpm(runs) {', '  let total = 0;'],
    buggyLine: '  for (let i = 0; i <= runs.length; i++) {',
    fixedLine: 'for (let i = 0; i < runs.length; i++) {',
    contextAfter: ['    total += runs[i];', '  }', '  return total;', '}'],
  },
  {
    id: 'bug_react_state',
    language: 'React JSX',
    title: 'Direct State Mutation on Reset',
    hint: 'Use setter function instead of mutating state array.',
    contextBefore: ['function useQueue() {', '  const [items, setItems] = useState([]);'],
    buggyLine: '  items.push("next");',
    fixedLine: 'setItems((prev) => [...prev, "next"]);',
    contextAfter: ['  return items;', '}'],
  },
  {
    id: 'bug_py_divzero',
    language: 'Python',
    title: 'ZeroDivisionError on Empty Session',
    hint: 'Guard against empty values list before dividing.',
    contextBefore: ['def mean_wpm(scores: list[int]) -> float:'],
    buggyLine: '    return sum(scores) / len(scores)',
    fixedLine: 'return sum(scores) / max(1, len(scores))',
    contextAfter: ['# Safe fallback for empty stats'],
  },
  {
    id: 'bug_sql_null',
    language: 'SQL',
    title: 'Broken NULL Comparison in Query',
    hint: 'Use IS NULL instead of = NULL in SQL WHERE clause.',
    contextBefore: ['SELECT id, email FROM "User"'],
    buggyLine: 'WHERE "deletedAt" = NULL;',
    fixedLine: 'WHERE "deletedAt" IS NULL;',
    contextAfter: ['ORDER BY "createdAt" DESC;'],
  },
  {
    id: 'bug_json_parse',
    language: 'TypeScript',
    title: 'Unguarded LocalStorage Read',
    hint: 'Provide fallback "[]" string before JSON.parse.',
    contextBefore: ['export function loadSaved(): string[] {'],
    buggyLine: '  return JSON.parse(localStorage.getItem("keys"));',
    fixedLine: 'return JSON.parse(localStorage.getItem("keys") || "[]");',
    contextAfter: ['}'],
  },
  {
    id: 'bug_react_key',
    language: 'React JSX',
    title: 'Index Key Causing Stale List',
    hint: 'Use item.id instead of array index i.',
    contextBefore: ['{items.map((item, i) => ('],
    buggyLine: '  <Row key={i} data={item} />',
    fixedLine: '<Row key={item.id} data={item} />',
    contextAfter: ['))}'],
  },
  {
    id: 'bug_ts_nullish',
    language: 'TypeScript',
    title: 'Zero Treated as Falsy Default',
    hint: 'Use nullish coalescing ?? instead of || so 0 stays valid.',
    contextBefore: ['export function readCount(n?: number) {'],
    buggyLine: '  return n || 10;',
    fixedLine: 'return n ?? 10;',
    contextAfter: ['}'],
  },
  {
    id: 'bug_py_mutable_default',
    language: 'Python',
    title: 'Shared Mutable Default Argument',
    hint: 'Default tags parameter to None instead of [].',
    contextBefore: ['# Avoid leaking list across calls'],
    buggyLine: 'def add_tag(tag: str, tags: list[str] = []):',
    fixedLine: 'def add_tag(tag: str, tags: list[str] | None = None):',
    contextAfter: ['    tags = tags or []'],
  },
  {
    id: 'bug_sql_group',
    language: 'SQL',
    title: 'Invalid Aggregate Filter Clause',
    hint: 'Filter aggregated COUNT with HAVING instead of WHERE.',
    contextBefore: ['SELECT "userId", COUNT(*) FROM "PracticeSession"', 'GROUP BY "userId"'],
    buggyLine: 'WHERE COUNT(*) >= 5;',
    fixedLine: 'HAVING COUNT(*) >= 5;',
    contextAfter: ['ORDER BY COUNT(*) DESC;'],
  },
  {
    id: 'bug_js_sort_num',
    language: 'JavaScript',
    title: 'Lexicographic Numeric Sort Bug',
    hint: 'Provide numeric comparator (a, b) => a - b.',
    contextBefore: ['export function sortScores(nums) {'],
    buggyLine: '  return [...nums].sort();',
    fixedLine: 'return [...nums].sort((a, b) => a - b);',
    contextAfter: ['}'],
  },
  {
    id: 'bug_ts_spread_override',
    language: 'TypeScript',
    title: 'Default Property Overwrites Input',
    hint: 'Place defaults before ...opts spread.',
    contextBefore: ['export function buildConfig(opts: Config) {'],
    buggyLine: '  return { ...opts, timeout: 3000 };',
    fixedLine: 'return { timeout: 3000, ...opts };',
    contextAfter: ['}'],
  },
  {
    id: 'bug_css_calc',
    language: 'CSS',
    title: 'Broken Spaces Inside calc()',
    hint: 'Add spaces around the - operator inside calc().',
    contextBefore: ['.viewport-pane {'],
    buggyLine: '  height: calc(100dvh-64px);',
    fixedLine: 'height: calc(100dvh - 64px);',
    contextAfter: ['}'],
  },
  {
    id: 'bug_node_path',
    language: 'TypeScript',
    title: 'Unsafe String Concatenated Path',
    hint: 'Use path.join(dir, file) instead of raw slash concat.',
    contextBefore: ['export function resolveDoc(dir: string, file: string) {'],
    buggyLine: '  return dir + "/" + file;',
    fixedLine: 'return path.join(dir, file);',
    contextAfter: ['}'],
  },
  {
    id: 'bug_react_cleanup',
    language: 'React JSX',
    title: 'Leaked Window Event Listener',
    hint: 'Remove listener cleanly in useEffect cleanup.',
    contextBefore: ['useEffect(() => {', '  window.addEventListener("keydown", onKey);'],
    buggyLine: '  return () => window.addEventListener("keydown", onKey);',
    fixedLine: 'return () => window.removeEventListener("keydown", onKey);',
    contextAfter: ['}, [onKey]);'],
  },
  {
    id: 'bug_async_all',
    language: 'TypeScript',
    title: 'Missing Await on Promise.all',
    hint: 'Await Promise.all so resolved arrays return.',
    contextBefore: ['export async function loadBoth() {'],
    buggyLine: '  const [a, b] = Promise.all([getA(), getB()]);',
    fixedLine: 'const [a, b] = await Promise.all([getA(), getB()]);',
    contextAfter: ['  return { a, b };', '}'],
  },
  {
    id: 'bug_py_dict_get',
    language: 'Python',
    title: 'KeyError on Missing Config Key',
    hint: 'Use .get("mode", "standard") for safe lookup.',
    contextBefore: ['def read_mode(cfg: dict[str, str]) -> str:'],
    buggyLine: '    return cfg["mode"]',
    fixedLine: 'return cfg.get("mode", "standard")',
    contextAfter: ['# Prevents runtime KeyError'],
  },
  {
    id: 'bug_sql_limit',
    language: 'SQL',
    title: 'Missing ORDER BY Before LIMIT',
    hint: 'Order by "createdAt" DESC before applying LIMIT 10.',
    contextBefore: ['SELECT id, wpm FROM "PracticeSession"'],
    buggyLine: 'LIMIT 10;',
    fixedLine: 'ORDER BY "createdAt" DESC LIMIT 10;',
    contextAfter: ['-- Deterministic recent slice'],
  },
  {
    id: 'bug_regex_escape',
    language: 'JavaScript',
    title: 'Unanchored Dot Matching Any Char',
    hint: 'Escape the dot before ts extension (\\.ts$).',
    contextBefore: ['export const isTsFile = (name) =>'],
    buggyLine: '  /\\.ts/.test(name);',
    fixedLine: '/\\.ts$/.test(name);',
    contextAfter: ['// Must match end of filename'],
  },
  {
    id: 'bug_abort_fetch',
    language: 'TypeScript',
    title: 'Fetch Missing AbortSignal',
    hint: 'Pass { signal: controller.signal } to fetch.',
    contextBefore: ['const controller = new AbortController();'],
    buggyLine: 'const res = await fetch("/api/profile");',
    fixedLine: 'const res = await fetch("/api/profile", { signal: controller.signal });',
    contextAfter: ['return res.json();'],
  },
];

interface CircuitSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export default function BugHunterGame() {
  const [status, setStatus] = useState<'idle' | 'playing' | 'gameover'>('idle');
  const [deck, setDeck] = useState<BugTicket[]>(BUG_TICKETS);
  const [timeLeft, setTimeLeft] = useState(75);
  const [ticketIndex, setTicketIndex] = useState(0);
  const [typedPatch, setTypedPatch] = useState('');
  const [bugsFixed, setBugsFixed] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [totalKeys, setTotalKeys] = useState(0);
  const [ticketClearedFlash, setTicketClearedFlash] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startTimeRef = useRef<number>(0);
  const savedRunRef = useRef(false);
  const playSound = useMechanicalSound(true);
  const ticket = deck[ticketIndex % deck.length];

  const fxRef = useRef({
    width: 900,
    height: 550,
    sparks: [] as CircuitSpark[],
    botMood: 'scan' as 'scan' | 'happy' | 'error',
    botMoodUntil: 0,
    screenPulse: 0,
    packets: Array.from({ length: 18 }, (_, idx) => ({
      lane: idx,
      progress: Math.random(),
      speed: 0.0025 + Math.random() * 0.004,
    })),
  });

  const stateRef = useRef({
    status,
    ticket,
    typedPatch,
    combo,
  });

  useEffect(() => {
    stateRef.current = { status, ticket, typedPatch, combo };
  }, [status, ticket, typedPatch, combo]);

  const spawnPatchSparks = useCallback((color: string, count: number) => {
    const fx = fxRef.current;
    const cx = fx.width / 2;
    const cy = fx.height * 0.52;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2 + Math.random() * 5;
      fx.sparks.push({
        x: cx + (Math.random() - 0.5) * 140,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.2,
        life: 32,
        maxLife: 32,
        color,
        size: 2 + Math.random() * 3,
      });
    }
  }, []);

  // 60FPS Cyber Circuit Canvas + Animated Code-Sentinel Companion Bot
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
      const now = Date.now();
      const mood = now < fx.botMoodUntil ? fx.botMood : 'scan';

      ctx.clearRect(0, 0, w, h);

      // 1. Cyber Circuit Traces + Traveling Data Packets
      ctx.lineWidth = 1;
      for (const p of fx.packets) {
        p.progress = (p.progress + p.speed) % 1;
        const y = ((p.lane + 0.5) / fx.packets.length) * h;
        const x = p.progress * w;
        ctx.strokeStyle = 'rgba(0, 212, 184, 0.06)';
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();

        ctx.fillStyle = p.lane % 2 === 0 ? 'rgba(0, 212, 184, 0.45)' : 'rgba(79, 141, 253, 0.45)';
        ctx.fillRect(x, y - 1, 14, 2);
      }

      // 2. Animated Code-Sentinel Companion Drone (Top-Right of Stage, away from text)
      const botX = Math.max(80, w - 76);
      const botY = 66 + Math.sin(time * 0.0035) * 6;
      const botAccent = mood === 'happy' ? '#34d399' : mood === 'error' ? '#fb7185' : '#00d4b8';

      ctx.save();
      ctx.translate(botX, botY);

      // Orbiting compiler ring
      ctx.save();
      ctx.rotate(time * 0.002);
      ctx.strokeStyle = botAccent;
      ctx.globalAlpha = 0.45;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Drone Chassis
      ctx.fillStyle = '#07111f';
      ctx.strokeStyle = botAccent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-22, -16, 44, 32, 10);
      ctx.fill();
      ctx.stroke();

      // Visor Eyes (^ ^ happy, X X error, glowing cyan scan)
      ctx.strokeStyle = botAccent;
      ctx.fillStyle = botAccent;
      ctx.lineWidth = 2.2;
      if (mood === 'happy') {
        ctx.beginPath();
        ctx.arc(-8, 1, 4, Math.PI, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(8, 1, 4, Math.PI, 0);
        ctx.stroke();
      } else if (mood === 'error') {
        ctx.beginPath();
        ctx.moveTo(-11, -4); ctx.lineTo(-5, 2);
        ctx.moveTo(-5, -4); ctx.lineTo(-11, 2);
        ctx.moveTo(5, -4); ctx.lineTo(11, 2);
        ctx.moveTo(11, -4); ctx.lineTo(5, 2);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(-8, -1, 3.2, 0, Math.PI * 2);
        ctx.arc(8, -1, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Antenna Pip
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(0, -24);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -26, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3. Patch Sparks & Wave Pulse
      if (fx.screenPulse > 0.04) {
        ctx.save();
        ctx.globalAlpha = fx.screenPulse * 0.25;
        ctx.fillStyle = '#10b981';
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
        fx.screenPulse *= 0.85;
      }

      for (let i = fx.sparks.length - 1; i >= 0; i--) {
        const s = fx.sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.12;
        s.life -= 1;
        const alpha = Math.max(0, s.life / s.maxLife);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        if (s.life <= 0) fx.sparks.splice(i, 1);
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const startGame = () => {
    setDeck(shuffleArray(BUG_TICKETS));
    startTimeRef.current = Date.now();
    savedRunRef.current = false;
    setTimeLeft(75);
    setTicketIndex(0);
    setTypedPatch('');
    setBugsFixed(0);
    setScore(0);
    setCombo(0);
    setMistakes(0);
    setTotalKeys(0);
    fxRef.current.sparks = [];
    setStatus('playing');
    playSound('space');
  };

  const skipTicket = useCallback(() => {
    setCombo(0);
    setTypedPatch('');
    setTicketIndex((idx) => idx + 1);
  }, []);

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
      if (e.key === 'Backspace') {
        e.preventDefault();
        setTypedPatch((prev) => prev.slice(0, -1));
        return;
      }
      if (e.key.length !== 1) return;
      if (e.key === ' ') e.preventDefault();

      const target = stateRef.current.ticket.fixedLine;
      const curTyped = stateRef.current.typedPatch;
      const expected = target[curTyped.length];

      setTotalKeys((k) => k + 1);

      if (e.key !== expected) {
        playSound('error');
        fxRef.current.botMood = 'error';
        fxRef.current.botMoodUntil = Date.now() + 500;
        spawnPatchSparks('#fb7185', 8);
        setMistakes((m) => m + 1);
        setCombo(0);
        return;
      }

      playSound('normal');
      spawnPatchSparks('#00d4b8', 4);
      const next = curTyped + e.key;
      setTypedPatch(next);

      if (next === target) {
        playSound('space');
        fxRef.current.botMood = 'happy';
        fxRef.current.botMoodUntil = Date.now() + 900;
        fxRef.current.screenPulse = 1;
        spawnPatchSparks('#34d399', 26);

        const nextCombo = stateRef.current.combo + 1;
        setCombo(nextCombo);
        setBugsFixed((b) => b + 1);
        setScore((s) => s + target.length * 10 + nextCombo * 50);
        setTimeLeft((t) => Math.min(99, t + 4));
        setTicketClearedFlash(true);
        setTimeout(() => {
          setTicketClearedFlash(false);
          setTypedPatch('');
          setTicketIndex((idx) => idx + 1);
        }, 280);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, playSound, spawnPatchSparks]);

  const accuracy = totalKeys > 0 ? Math.max(0, Math.round(((totalKeys - mistakes) / totalKeys) * 100)) : 100;
  const elapsedMs = startTimeRef.current ? Math.max(1500, Date.now() - startTimeRef.current) : 75000;
  const wpm = useMemo(() => {
    if (totalKeys <= 0) return 0;
    const correctChars = Math.max(0, totalKeys - mistakes);
    return Math.round((correctChars / 5) / (elapsedMs / 60000));
  }, [totalKeys, mistakes, elapsedMs]);

  useEffect(() => {
    if (status !== 'gameover' || savedRunRef.current || startTimeRef.current === 0) return;
    savedRunRef.current = true;
    recordGameSession({
      gameId: 'bug-hunter',
      wpm,
      accuracy,
      errors: mistakes,
      durationMs: Math.max(1500, Date.now() - startTimeRef.current),
    });
  }, [status, wpm, accuracy, mistakes]);

  return (
    <div className="relative flex h-full w-full select-none flex-col overflow-hidden bg-[#02050b] font-sans text-slate-100">
      {/* Top HUD */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#040812]/90 px-4 py-3 pr-36 sm:pl-6 sm:pr-44 lg:pr-32">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#00d4b8]/35 bg-[#00d4b8]/15 text-[#00d4b8]">
            <Bug className="h-5 w-5" />
          </div>
          <div>
            <p className="font-code text-[10px] uppercase tracking-[0.2em] text-[#00d4b8]">
              Diff Surgeon · {ticket.language}
            </p>
            <h2 className="text-base font-bold text-white sm:text-lg">Bug Hunter</h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 font-code text-xs">
          <div>
            <span className="text-slate-500">TIME </span>
            <span className={timeLeft <= 12 ? 'font-bold text-rose-400' : 'font-bold text-[#00d4b8]'}>
              {timeLeft}s
            </span>
          </div>
          <div>
            <span className="text-slate-500">FIXED </span>
            <span className="font-bold text-[#4f8dfd]">{bugsFixed}</span>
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

      {/* Main 60fps Circuit Canvas + Code Diff Stage */}
      <div ref={stageRef} className="relative z-10 flex flex-1 flex-col justify-center overflow-hidden px-4 py-6 sm:px-8">
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

        {status === 'playing' && (
          <div className="relative z-20 mx-auto w-full max-w-4xl space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="rounded-full border border-[#4f8dfd]/30 bg-[#4f8dfd]/10 px-3 py-1 font-code text-[11px] text-[#8ab4ff]">
                  Ticket #{(ticketIndex % BUG_TICKETS.length) + 1} · {ticket.language}
                </span>
                <h3 className="mt-2 text-lg font-bold text-white sm:text-xl">{ticket.title}</h3>
                <p className="mt-0.5 text-sm text-slate-400">{ticket.hint}</p>
              </div>
              <Button variant="secondary" onClick={skipTicket}>
                <SkipForward className="mr-1.5 h-4 w-4" />
                Skip
              </Button>
            </div>

            <div
              className={`overflow-x-auto rounded-2xl border p-5 font-code text-xs leading-relaxed backdrop-blur-md transition-colors sm:text-sm ${
                ticketClearedFlash
                  ? 'border-emerald-400 bg-emerald-950/60'
                  : 'border-white/[0.12] bg-[#050a14]/90'
              }`}
            >
              {ticket.contextBefore.map((line, i) => (
                <div key={`b-${i}`} className="whitespace-pre text-slate-500">
                  {line}
                </div>
              ))}

              <div className="my-1.5 rounded bg-rose-500/15 px-2 py-1 text-rose-300 line-through decoration-rose-400/70">
                - {ticket.buggyLine}
              </div>

              <div className="my-1.5 rounded border border-[#00d4b8]/35 bg-[#00d4b8]/10 px-2.5 py-2 whitespace-pre-wrap break-all">
                <span className="mr-2 font-bold text-[#00d4b8]">+</span>
                {ticket.fixedLine.split('').map((char, idx) => {
                  const done = idx < typedPatch.length;
                  const active = idx === typedPatch.length;
                  return (
                    <span
                      key={idx}
                      className={
                        done
                          ? 'font-bold text-emerald-300'
                          : active
                            ? 'rounded bg-cyan-400/30 text-white underline'
                            : 'text-slate-400'
                      }
                    >
                      {char}
                    </span>
                  );
                })}
              </div>

              {ticket.contextAfter.map((line, i) => (
                <div key={`a-${i}`} className="whitespace-pre text-slate-500">
                  {line}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between font-code text-xs text-slate-400">
              <span>Type the highlighted `+` patch line (+4s bonus per bug fixed)</span>
              <span>Accuracy: <strong className="text-[#00d4b8]">{accuracy}%</strong></span>
            </div>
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
            className="absolute inset-0 z-50 flex items-center justify-center bg-[#02050b]/88 p-4 backdrop-blur-lg"
          >
            <div className="w-full max-w-lg rounded-3xl border border-[#00d4b8]/30 bg-[#060b16]/95 p-8 text-center shadow-2xl">
              {status === 'idle' ? (
                <>
                  <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#00d4b8]/35 bg-[#00d4b8]/15 text-[#00d4b8]">
                    <Bug className="h-8 w-8" />
                  </div>
                  <p className="font-code text-xs uppercase tracking-[0.25em] text-[#00d4b8]">
                    Developer Patch Sprint
                  </p>
                  <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-5xl">
                    BUG HUNTER
                  </h1>
                  <p className="mx-auto mt-3 max-w-md text-sm text-slate-400">
                    Spot broken TypeScript, React, Python &amp; SQL lines alongside your Sentinel Bot and deploy clean patches before the sprint ends.
                  </p>
                  <Button onClick={startGame} className="mt-8 w-full max-w-xs py-6 text-base font-bold">
                    <Play className="mr-2 h-5 w-5 fill-current" />
                    START PATCHING
                  </Button>
                </>
              ) : (
                <>
                  {bugsFixed > 0 ? (
                    <CheckCircle2 className="mx-auto mb-4 h-14 w-14 text-[#00d4b8]" />
                  ) : (
                    <Trophy className="mx-auto mb-4 h-14 w-14 text-amber-400" />
                  )}
                  <h2 className="text-3xl font-black uppercase text-white sm:text-4xl">
                    SPRINT DEPLOYED
                  </h2>
                  <div className="my-6 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center font-code">
                    <div className="rounded-xl border border-white/10 bg-[#02050b] p-3">
                      <p className="text-[10px] uppercase text-slate-500">Bugs Fixed</p>
                      <p className="mt-1 text-xl font-bold text-[#00d4b8]">{bugsFixed}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[#02050b] p-3">
                      <p className="text-[10px] uppercase text-slate-500">WPM</p>
                      <p className="mt-1 text-xl font-bold text-white">{wpm}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[#02050b] p-3">
                      <p className="text-[10px] uppercase text-slate-500">Accuracy</p>
                      <p className="mt-1 text-xl font-bold text-[#4f8dfd]">{accuracy}%</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[#02050b] p-3">
                      <p className="text-[10px] uppercase text-slate-500">Score</p>
                      <p className="mt-1 text-xl font-bold text-amber-300">{score}</p>
                    </div>
                  </div>
                  <Button onClick={startGame} className="w-full max-w-xs">
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Hunt Again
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
