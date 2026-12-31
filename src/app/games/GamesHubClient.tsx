"use client";

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  CloudLightning, Gauge, ShieldAlert, Terminal, Leaf,
  Crosshair, Zap, BrainCircuit, Headphones, Command,
  Gamepad2, X, Keyboard, Sparkles, Bug
} from 'lucide-react';
import LetterGame from '@/components/LetterGame';
import NeonSprintGame from '@/components/NeonSprintGame';
import CyberDefendGame from '@/components/CyberDefendGame';
import CodeBreakerGame from '@/components/CodeBreakerGame';
import TerminalHackerGame from '@/components/TerminalHackerGame';
import ZenGardenGame from '@/components/ZenGardenGame';
import SyntaxShooterGame from '@/components/SyntaxShooterGame';
import MemoryMatrixGame from '@/components/MemoryMatrixGame';
import TypeRacerGame from '@/components/TypeRacerGame';
import PredatorBossGame from '@/components/PredatorBossGame';
import RhythmTyperGame from '@/components/RhythmTyperGame';
import BugHunterGame from '@/components/BugHunterGame';

const GAMES = [
  {
    id: 'letter-rain',
    title: 'Letter Rain',
    description: 'Typing reflex minigame. Letters fall fast, destroy them by typing the correct keys.',
    icon: CloudLightning,
    image: '/media/games/letter%20rain.png',
    status: 'online',
    color: 'text-[#39FF14]',
    bg: 'bg-[#39FF14]/10',
    border: 'hover:border-[#39FF14]/30'
  },
  {
    id: 'neon-sprint',
    title: 'Neon Sprint',
    description: 'Type consecutive words to fuel your quantum slipstream and race against the 60s clock.',
    icon: Gauge,
    image: '/media/games/neon%20sprint.png',
    status: 'online',
    color: 'text-cyan-400',
    bg: 'bg-cyan-400/10',
    border: 'hover:border-cyan-400/30'
  },
  {
    id: 'cyber-defend',
    title: 'Cyber Defend',
    description: 'Stop incoming network attacks by typing their encrypted sequences accurately.',
    icon: ShieldAlert,
    image: '/media/games/cyber%20defend.png',
    status: 'online',
    color: 'text-red-500',
    bg: 'bg-red-500/10',
    border: 'hover:border-red-500/30'
  },
  {
    id: 'code-breaker',
    title: 'Code Breaker',
    description: 'Reverse engineer scrambled strings of code before system trace hits 100%.',
    icon: Terminal,
    image: '/media/games/code%20breaker.png',
    status: 'online',
    color: 'text-purple-400',
    bg: 'bg-purple-400/10',
    border: 'hover:border-purple-400/30'
  },
  {
    id: 'zen-garden',
    title: 'Zen Garden',
    description: 'Relaxing environment with no timer. Focus purely on hitting 100% accuracy.',
    icon: Leaf,
    image: '/media/games/zen%20garden.png',
    status: 'online',
    color: 'text-emerald-400',
    bg: 'bg-emerald-400/10',
    border: 'hover:border-emerald-400/30'
  },
  {
    id: 'syntax-shooter',
    title: 'Syntax Shooter',
    description: 'Target semicolons, brackets, and logical operators in an Asteroids-style shooter.',
    icon: Crosshair,
    image: '/media/games/syntax%20shooter.png',
    status: 'online',
    color: 'text-amber-400',
    bg: 'bg-amber-400/10',
    border: 'hover:border-amber-400/30'
  },
  {
    id: 'type-racer',
    title: 'Type Racer Pro',
    description: 'Compete in high-octane drag races against Ghost Driver AI using pure WPM velocity.',
    icon: Zap,
    image: '/media/games/type%20racer%20pro.png',
    status: 'online',
    color: 'text-blue-400',
    bg: 'bg-blue-400/10',
    border: 'hover:border-blue-400/30'
  },
  {
    id: 'memory-matrix',
    title: 'Memory Matrix',
    description: 'A hex code sequence flashes briefly. Recall and retype it from memory.',
    icon: BrainCircuit,
    image: '/media/games/memory%20matrix.png',
    status: 'online',
    color: 'text-pink-400',
    bg: 'bg-pink-400/10',
    border: 'hover:border-pink-400/30'
  },
  {
    id: 'rhythm-typer',
    title: 'Rhythm Typer',
    description: 'Sync your keystrokes to an energetic Web Audio synth beat for up to 4x multipliers.',
    icon: Headphones,
    image: '/media/games/rhythm%20typer.png',
    status: 'online',
    color: 'text-fuchsia-400',
    bg: 'bg-fuchsia-400/10',
    border: 'hover:border-fuchsia-400/30'
  },
  {
    id: 'terminal-hacker',
    title: 'Terminal Hacker',
    description: 'Simulated mainframe penetration. Execute bash commands fast enough to slip through.',
    icon: Command,
    image: '/media/games/terminal%20hacker.png',
    status: 'online',
    color: 'text-teal-400',
    bg: 'bg-teal-400/10',
    border: 'hover:border-teal-400/30'
  },
  {
    id: 'predator-boss',
    title: 'Predator Boss',
    description: 'Rimuru Raid Mode: Devour threat waves to charge Black Flame, Thought Accel & Uriel Shield.',
    icon: Sparkles,
    image: '',
    status: 'online',
    color: 'text-purple-400',
    bg: 'bg-purple-500/15',
    border: 'hover:border-purple-400/40'
  },
  {
    id: 'bug-hunter',
    title: 'Bug Hunter',
    description: 'Diff Surgeon: Spot syntax & logic bugs in TS/React/Python/SQL and type only the clean fix patch.',
    icon: Bug,
    image: '',
    status: 'online',
    color: 'text-[#00d4b8]',
    bg: 'bg-[#00d4b8]/15',
    border: 'hover:border-[#00d4b8]/40'
  }
];

const KEYDOWN_ONLY_GAMES = new Set([
  'letter-rain',
  'code-breaker',
  'terminal-hacker',
  'predator-boss',
  'rhythm-typer',
  'bug-hunter',
]);

export default function GamesHubClient() {
  const [activeGame, setActiveGame] = useState<string | null>(null);
  const mobileBridgeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!activeGame) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveGame(null);
      }
    };
    window.addEventListener('keydown', onEscape);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onEscape);
    };
  }, [activeGame]);

  if (activeGame) {
    const needsMobileBridge = KEYDOWN_ONLY_GAMES.has(activeGame);

    return (
      <div className="fixed inset-0 z-[100] flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#030403] animate-in fade-in zoom-in-95 duration-300">
        {/* Top-right clear Exit control (never overlaps centered HUD timers) */}
        <div className="pointer-events-none absolute right-4 top-4 z-[120] flex items-center gap-2">
          {needsMobileBridge && (
            <button
              type="button"
              onClick={() => mobileBridgeRef.current?.focus()}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/85 px-3 py-2 text-xs font-semibold text-slate-200 shadow-lg backdrop-blur-md transition hover:border-[#4f8dfd]/60 hover:text-white lg:hidden"
            >
              <Keyboard className="h-3.5 w-3.5 text-[#4f8dfd]" />
              Keyboard
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveGame(null)}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/85 px-3.5 py-2 text-xs font-semibold text-slate-200 shadow-lg backdrop-blur-md transition hover:border-red-500/60 hover:bg-red-500/20 hover:text-white"
            title="Exit to Hub (Esc)"
          >
            <X className="h-4 w-4" />
            <span className="hidden sm:inline">Exit</span>
          </button>
        </div>

        {/* Soft-keyboard bridge for touch devices on keydown-only games */}
        {needsMobileBridge && (
          <input
            ref={mobileBridgeRef}
            aria-label="Touch keyboard input for active game"
            value=""
            onChange={(e) => {
              const val = e.target.value;
              if (!val) return;
              const char = val[val.length - 1];
              window.dispatchEvent(new KeyboardEvent('keydown', { key: char, bubbles: true }));
            }}
            onKeyDown={(e) => {
              if (e.key === 'Backspace' || e.key === 'Enter') {
                e.preventDefault();
                window.dispatchEvent(new KeyboardEvent('keydown', { key: e.key, bubbles: true }));
              }
            }}
            className="pointer-events-none fixed left-0 top-0 -z-50 h-px w-px opacity-0"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
          />
        )}

        {/* Full Screen Game Container */}
        <div
          className="relative h-full w-full flex-1"
          onClick={() => {
            if (needsMobileBridge && window.innerWidth < 1024) {
              mobileBridgeRef.current?.focus();
            }
          }}
        >
          {activeGame === 'letter-rain' ? (
            <LetterGame />
          ) : activeGame === 'neon-sprint' ? (
            <NeonSprintGame />
          ) : activeGame === 'cyber-defend' ? (
            <CyberDefendGame />
          ) : activeGame === 'code-breaker' ? (
            <CodeBreakerGame />
          ) : activeGame === 'terminal-hacker' ? (
            <TerminalHackerGame />
          ) : activeGame === 'zen-garden' ? (
            <ZenGardenGame />
          ) : activeGame === 'syntax-shooter' ? (
            <SyntaxShooterGame />
          ) : activeGame === 'memory-matrix' ? (
            <MemoryMatrixGame />
          ) : activeGame === 'type-racer' ? (
            <TypeRacerGame />
          ) : activeGame === 'predator-boss' ? (
            <PredatorBossGame />
          ) : activeGame === 'rhythm-typer' ? (
            <RhythmTyperGame />
          ) : activeGame === 'bug-hunter' ? (
            <BugHunterGame />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <div className="text-center text-gray-500">
                <Gamepad2 className="mx-auto mb-4 h-16 w-16 opacity-50" />
                <h2 className="mb-2 text-2xl font-bold text-white">Game Not Found</h2>
                <p>This game is currently offline or still in development.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {GAMES.map((game, idx) => {
        const Icon = game.icon;
        const isOnline = game.status === 'online';
        return (
          <motion.div
            key={game.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            onClick={() => (isOnline ? setActiveGame(game.id) : null)}
            className={`
              relative flex flex-col rounded-2xl border p-6 backdrop-blur-sm transition-all duration-300
              ${isOnline ? 'group cursor-pointer overflow-hidden border-white/10 bg-black/40 hover:-translate-y-1 hover:bg-black/60 hover:shadow-[0_15px_40px_-10px_rgba(0,0,0,0.8)] ' + game.border : 'select-none border-white/5 bg-black/40 opacity-60'}
            `}
          >
            {isOnline ? (
              <div className="absolute right-4 top-4 flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#39FF14] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#39FF14]" />
                </span>
                <span className="text-[9px] font-bold uppercase tracking-widest text-[#39FF14]">Live</span>
              </div>
            ) : (
              <div className="absolute right-4 top-4 text-[9px] font-bold uppercase tracking-widest text-amber-300/80">
                Coming Soon
              </div>
            )}

            <div className={`mb-5 flex h-14 w-14 items-center justify-center overflow-hidden rounded-full ring-2 ring-white/10 ${game.bg} ${game.color} ${isOnline ? 'shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:ring-current' : ''}`}>
              {game.image ? (
                <img
                  src={game.image}
                  alt={game.title}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                  }}
                />
              ) : null}
              <Icon className={`h-6 w-6 ${game.image ? 'hidden' : ''}`} />
            </div>

            <h3 className="mb-2 text-xl font-bold text-white">{game.title}</h3>
            <p className="flex-1 text-sm leading-relaxed text-gray-400">
              {game.description}
            </p>

            {isOnline && (
              <div className="mt-6 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400 transition-colors group-hover:text-white">
                Play Now <Gamepad2 className="h-3.5 w-3.5" />
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
