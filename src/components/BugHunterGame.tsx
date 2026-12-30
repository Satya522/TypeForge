"use client";

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bug, CheckCircle2, Play, RotateCcw, SkipForward, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMechanicalSound } from '@/hooks/useMechanicalSound';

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
];

export default function BugHunterGame() {
  const [status, setStatus] = useState<'idle' | 'playing' | 'gameover'>('idle');
  const [timeLeft, setTimeLeft] = useState(75);
  const [ticketIndex, setTicketIndex] = useState(0);
  const [typedPatch, setTypedPatch] = useState('');
  const [bugsFixed, setBugsFixed] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [totalKeys, setTotalKeys] = useState(0);
  const [ticketClearedFlash, setTicketClearedFlash] = useState(false);

  const playSound = useMechanicalSound(true);
  const ticket = BUG_TICKETS[ticketIndex % BUG_TICKETS.length];

  const stateRef = useRef({
    status,
    ticket,
    typedPatch,
    combo,
  });

  useEffect(() => {
    stateRef.current = { status, ticket, typedPatch, combo };
  }, [status, ticket, typedPatch, combo]);

  const startGame = () => {
    setTimeLeft(75);
    setTicketIndex(0);
    setTypedPatch('');
    setBugsFixed(0);
    setScore(0);
    setCombo(0);
    setMistakes(0);
    setTotalKeys(0);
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
        setMistakes((m) => m + 1);
        setCombo(0);
        return;
      }

      playSound('normal');
      const next = curTyped + e.key;
      setTypedPatch(next);

      if (next === target) {
        playSound('space');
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
  }, [status, playSound]);

  const accuracy = totalKeys > 0 ? Math.max(0, Math.round(((totalKeys - mistakes) / totalKeys) * 100)) : 100;

  return (
    <div className="relative flex h-full w-full select-none flex-col overflow-hidden bg-[#02050b] font-sans text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(0,212,184,0.1),transparent_60%)]" />

      {/* Top HUD */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#040812]/90 px-4 py-3 pr-36 sm:px-6 lg:pr-32">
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

      {/* Main Code Diff Stage */}
      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-6 sm:px-8">
        {status === 'playing' && (
          <div className="space-y-5">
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

            {/* Code Snippet Diff Card */}
            <div
              className={`overflow-x-auto rounded-2xl border p-5 font-code text-xs leading-relaxed transition-colors sm:text-sm ${
                ticketClearedFlash
                  ? 'border-emerald-400 bg-emerald-950/30'
                  : 'border-white/[0.1] bg-[#050a14]'
              }`}
            >
              {ticket.contextBefore.map((line, i) => (
                <div key={`b-${i}`} className="whitespace-pre text-slate-500">
                  {line}
                </div>
              ))}

              {/* Buggy line */}
              <div className="my-1.5 rounded bg-rose-500/15 px-2 py-1 text-rose-300 line-through decoration-rose-400/70">
                - {ticket.buggyLine}
              </div>

              {/* Clean patch line to type */}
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

            <div className="flex items-center justify-between font-code text-xs text-slate-500">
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
            className="absolute inset-0 z-50 flex items-center justify-center bg-[#02050b]/92 p-4 backdrop-blur-xl"
          >
            <div className="w-full max-w-lg rounded-3xl border border-[#00d4b8]/30 bg-[#060b16] p-8 text-center shadow-2xl">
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
                    Spot broken TypeScript, React, Python &amp; SQL lines and type ONLY the clean fix patch to resolve tickets before time expires.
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
                  <div className="my-6 grid grid-cols-3 gap-3 text-center font-code">
                    <div className="rounded-xl border border-white/10 bg-[#02050b] p-3">
                      <p className="text-[10px] uppercase text-slate-500">Bugs Fixed</p>
                      <p className="mt-1 text-xl font-bold text-[#00d4b8]">{bugsFixed}</p>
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
