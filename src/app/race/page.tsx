"use client";

import { useState, useEffect, useRef } from 'react';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { getCommunitySocket } from '@/lib/socket';
import { useTypingEngine } from '@/hooks/useTypingEngine';
import TypingArea from '@/components/TypingArea';
import { pickNextNonRepeating } from '@/lib/textPool';
import { recordGameSession } from '@/lib/recordGameSession';
import type { Socket } from 'socket.io-client';
import { Bot, Keyboard, LogOut, Play, Trophy, Users } from 'lucide-react';

interface RacePlayer {
  id: string;
  name: string;
  color: string;
  wpm: number;
  progress: number;
  finished: boolean;
}

interface RaceState {
  id: string;
  creatorId: string;
  status: string;
  sentence: string;
  players: RacePlayer[];
}

const GHOST_SENTENCES = [
  'The TypeForge engine measures every millisecond between finger strikes so clean consistency wins over frantic bursts.',
  'Great typists read two words ahead while maintaining neutral wrists and calm breathing across the sprint.',
  'Precision turns complex code and long prose into effortless muscle memory without constant backspacing.',
  'Clean transitions across punctuation and camelCase identifiers separate deliberate pros from rushed keysmashers.',
  'Sustained velocity comes from keeping fingers hovering close to home row and eliminating wasted wrist travel.',
  'Every accurate stroke compounds momentum across long sprints while sloppy bursts trigger costly correction penalties.',
  'Modern engineers navigate editors, terminals, and pull requests rapidly when typing becomes automatic instinct.',
  'Focus on smooth cadence through the opening clause and let acceleration unfold naturally after five words.',
  'Even spacing between left and right hand alternating strokes keeps mechanical rhythm crisp under race pressure.',
  'Balanced ergonomics let you clear back-to-back multiplayer heats without forearm strain or finger stiffness.',
  'Calm concentration keeps accuracy above ninety-seven percent even when rival pacers surge down the final stretch.',
  'Clean posture transforms short practice sprints into measurable endurance across production codebases.',
  'Consistent key release timing cuts double-taps and neighbor slips when pushing past eighty words per minute.',
  'Treat every character with equal precision so top velocity arrives without trading away clean syntax.',
  'Deliberate practice patterns rewire stubborn reach habits into reliable high-speed reflex pathways.',
  'Steady breathing during a close race stabilizes tempo right when pressure mounts near ninety percent completion.',
];

export default function RacePage() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [socketReady, setSocketReady] = useState(false);
  const [soloGhostMode, setSoloGhostMode] = useState(false);
  const [lobbyState, setLobbyState] = useState<'menu' | 'waiting' | 'countdown' | 'racing' | 'finished'>('menu');
  const [raceId, setRaceId] = useState('');
  const [joinId, setJoinId] = useState('');
  const [players, setPlayers] = useState<RacePlayer[]>([]);
  const [sentence, setSentence] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [winner, setWinner] = useState<RacePlayer | null>(null);

  const {
    handleKey,
    finished: typingFinished,
    typed,
    currentIndex,
    wpm,
    rawWpm,
    accuracy,
    errors,
    elapsedMs,
    progress: typingProgress,
    restart,
  } = useTypingEngine(sentence);

  const prevProgressRef = useRef({ progress: 0, wpm: 0 });
  const ghostIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const recordedRaceRef = useRef(false);

  useEffect(() => {
    const s = getCommunitySocket();
    if (!s) return;

    s.connect();
    s.on('connect', () => {
      setSocketReady(true);
      s.emit('user:join', { name: 'Racer_' + Math.floor(Math.random() * 1000) });
    });
    s.on('connect_error', () => {
      setSocketReady(false);
    });
    setSocket(s);

    s.on('race:created', (race: RaceState) => {
      setRaceId(race.id);
      setSentence(race.sentence);
      setPlayers(race.players);
      setLobbyState('waiting');
      setErrorMsg('');
    });

    s.on('race:updated', (race: RaceState) => setPlayers(race.players));

    s.on('race:countdown', ({ seconds }: { seconds: number }) => {
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
      setLobbyState('countdown');
      setCountdown(seconds);
      countdownIntervalRef.current = setInterval(() => {
        setCountdown((c) => {
          if (c <= 1 && countdownIntervalRef.current) {
            clearInterval(countdownIntervalRef.current);
            countdownIntervalRef.current = null;
          }
          return c - 1;
        });
      }, 1000);
    });

    s.on('race:started', () => {
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }
      recordedRaceRef.current = false;
      setLobbyState('racing');
      restart();
    });

    s.on('race:progress', ({ players }: { players: RacePlayer[] }) => setPlayers(players));

    s.on('race:finished', ({ results }: { results: RacePlayer[] }) => {
      setLobbyState('finished');
      setPlayers(results);
      if (results.length > 0) setWinner(results[0]);
    });

    s.on('error', (msg: string) => setErrorMsg(msg));

    return () => {
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
      s.off('connect');
      s.off('connect_error');
      s.off('race:created');
      s.off('race:updated');
      s.off('race:countdown');
      s.off('race:started');
      s.off('race:progress');
      s.off('race:finished');
      s.off('error');
    };
  }, [restart]);

  // Ghost bot solo race simulation
  useEffect(() => {
    if (!soloGhostMode || lobbyState !== 'racing') return;

    const charLength = Math.max(sentence.length, 60);
    const botSpeeds: Record<string, number> = {
      'ghost-1': 58,
      'ghost-2': 74,
      'ghost-3': 92,
    };

    ghostIntervalRef.current = setInterval(() => {
      setPlayers((prev) =>
        prev.map((player) => {
          if (player.id === 'you') {
            return {
              ...player,
              wpm,
              progress: typingProgress,
              finished: typingFinished,
            };
          }
          const botWpm = botSpeeds[player.id] || 65;
          const pctPerTick = ((botWpm * 5) / 60 / charLength) * 25;
          const nextProg = Math.min(100, player.progress + pctPerTick);
          return {
            ...player,
            wpm: botWpm,
            progress: Math.round(nextProg),
            finished: nextProg >= 100,
          };
        })
      );
    }, 250);

    return () => {
      if (ghostIntervalRef.current) clearInterval(ghostIntervalRef.current);
    };
  }, [soloGhostMode, lobbyState, sentence.length, wpm, typingProgress, typingFinished]);

  useEffect(() => {
    if (soloGhostMode && lobbyState === 'racing' && typingFinished) {
      if (ghostIntervalRef.current) clearInterval(ghostIntervalRef.current);
      const finalPlayers = players
        .map((p) => (p.id === 'you' ? { ...p, wpm, progress: 100, finished: true } : p))
        .sort((a, b) => b.progress - a.progress || b.wpm - a.wpm);
      setPlayers(finalPlayers);
      setWinner(finalPlayers[0] || null);
      setLobbyState('finished');
    }
  }, [soloGhostMode, lobbyState, typingFinished, players, wpm]);

  useEffect(() => {
    if (lobbyState === 'finished' && !recordedRaceRef.current && elapsedMs >= 1000) {
      recordedRaceRef.current = true;
      recordGameSession({
        gameId: 'race',
        wpm,
        rawWpm,
        accuracy,
        errors,
        durationMs: elapsedMs,
      });
    }
  }, [lobbyState, elapsedMs, wpm, rawWpm, accuracy, errors]);

  useEffect(() => {
    if (soloGhostMode || lobbyState !== 'racing' || !socket) return;

    const interval = setInterval(() => {
      const pRef = prevProgressRef.current;
      if (pRef.progress !== typingProgress || pRef.wpm !== wpm) {
        socket.emit('race:progress', {
          raceId,
          progress: typingProgress,
          wpm,
          intervals: [],
        });
        prevProgressRef.current = { progress: typingProgress, wpm };
      }
    }, 500);

    return () => clearInterval(interval);
  }, [soloGhostMode, lobbyState, socket, raceId, typingProgress, wpm]);

  useEffect(() => {
    if (lobbyState !== 'racing' || typingFinished) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const activeEl = document.activeElement;
      if (activeEl === mobileInputRef.current) return;
      if (e.key.length === 1 || e.key === 'Backspace' || e.key === ' ') {
        e.preventDefault();
        handleKey(e.key);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lobbyState, typingFinished, handleKey]);

  const startGhostRace = () => {
    setErrorMsg('');
    setSoloGhostMode(true);
    setWinner(null);
    recordedRaceRef.current = false;
    const chosen = pickNextNonRepeating(GHOST_SENTENCES, sentence);
    setSentence(chosen);
    setPlayers([
      { id: 'you', name: 'You', color: '#4f8dfd', wpm: 0, progress: 0, finished: false },
      { id: 'ghost-1', name: 'Pace Bot (58 WPM)', color: '#00d4b8', wpm: 58, progress: 0, finished: false },
      { id: 'ghost-2', name: 'Cadence Bot (74 WPM)', color: '#a78bfa', wpm: 74, progress: 0, finished: false },
      { id: 'ghost-3', name: 'Apex Bot (92 WPM)', color: '#ffcf4a', wpm: 92, progress: 0, finished: false },
    ]);
    setLobbyState('racing');
    restart();
  };

  const exitToMenu = () => {
    if (ghostIntervalRef.current) clearInterval(ghostIntervalRef.current);
    setSoloGhostMode(false);
    setLobbyState('menu');
    setPlayers([]);
    setRaceId('');
    setWinner(null);
  };

  const handleCreateRace = () => {
    if (!socketReady) {
      startGhostRace();
      return;
    }
    setSoloGhostMode(false);
    socket?.emit('race:create', { maxPlayers: 4 });
  };

  const handleJoinRace = () => {
    if (!joinId.trim()) return;
    if (!socketReady) {
      setErrorMsg('Live multiplayer relay is offline in this environment. Launch Solo vs Ghost Bots instead.');
      return;
    }
    setSoloGhostMode(false);
    socket?.emit('race:join', joinId.trim());
    setRaceId(joinId.trim());
    setLobbyState('waiting');
  };

  const handleStartRace = () => {
    socket?.emit('race:start', raceId);
  };

  return (
    <div
      style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
      className="flex min-h-screen flex-col bg-[#02050b] text-slate-100"
    >
      <input
        ref={mobileInputRef}
        aria-label="Touch keyboard input for race"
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

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-16 pt-28 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div>
            <p className="font-code text-xs uppercase tracking-[0.2em] text-[#4f8dfd]">
              Speed Sprints
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Live &amp; Ghost Race Arena
            </h1>
          </div>
          {lobbyState !== 'menu' && (
            <div className="flex items-center gap-2">
              {lobbyState === 'racing' && (
                <Button variant="secondary" className="lg:hidden" onClick={() => mobileInputRef.current?.focus()}>
                  <Keyboard className="mr-2 h-4 w-4" />
                  Keyboard
                </Button>
              )}
              <Button variant="secondary" onClick={exitToMenu}>
                <LogOut className="mr-2 h-4 w-4" />
                Exit Lobby
              </Button>
            </div>
          )}
        </div>

        {!socketReady && lobbyState === 'menu' && (
          <div className="mb-6 rounded-2xl border border-[#4f8dfd]/30 bg-[#4f8dfd]/[0.08] px-5 py-4 text-sm text-slate-200">
            Live multiplayer WebSocket relay is currently offline in serverless production. Start an instant <strong>Solo vs Ghost Bots</strong> sprint right now!
          </div>
        )}

        {errorMsg && (
          <div className="mb-6 rounded-xl border border-rose-500/40 bg-rose-500/15 p-4 text-sm text-rose-200">
            {errorMsg}
          </div>
        )}

        {lobbyState === 'menu' && (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="flex flex-col justify-between rounded-2xl border border-[#4f8dfd]/30 bg-[#060b16] p-6">
              <div>
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#4f8dfd]/30 bg-[#4f8dfd]/15 text-[#4f8dfd]">
                  <Bot className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold text-white">Solo vs Ghost Bots</h2>
                <p className="mt-2 text-sm text-slate-400">
                  Race against calibrated 58, 74, and 92 WPM AI pacers with non-repeating prompts.
                </p>
              </div>
              <Button onClick={startGhostRace} className="mt-6 w-full">
                <Play className="mr-2 h-4 w-4" />
                Start Ghost Sprint
              </Button>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#060b16] p-6">
              <div>
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-slate-300">
                  <Users className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold text-white">Private Room</h2>
                <p className="mt-2 text-sm text-slate-400">
                  {socketReady
                    ? 'Create or join a live lobby code with friends.'
                    : 'Multiplayer room creation activates when the WebSocket server is attached.'}
                </p>
                <div className="mt-4 flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter Race ID"
                    value={joinId}
                    onChange={(e) => setJoinId(e.target.value)}
                    className="w-full rounded-xl border border-white/12 bg-[#02050b] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#4f8dfd] focus:outline-none"
                  />
                  <Button onClick={handleJoinRace} variant="secondary" disabled={!socketReady}>
                    Join
                  </Button>
                </div>
              </div>
              <Button onClick={handleCreateRace} variant="secondary" className="mt-4 w-full">
                {socketReady ? 'Create Multiplayer Lobby' : 'Launch Solo Warmup'}
              </Button>
            </div>
          </div>
        )}

        {lobbyState === 'waiting' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#060b16] p-6">
              <div>
                <p className="font-code text-xs uppercase tracking-wider text-slate-400">Race ID</p>
                <p className="mt-1 font-code text-2xl font-bold text-white">{raceId}</p>
              </div>
              {players[0]?.id === socket?.id && (
                <Button onClick={handleStartRace} disabled={players.length < 1}>
                  Start Race
                </Button>
              )}
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#060b16] p-6">
              <h2 className="mb-4 text-lg font-semibold text-white">Players in Lobby ({players.length}/4)</h2>
              <div className="space-y-3">
                {players.map((p) => (
                  <div key={p.id} className="flex items-center gap-3 rounded-xl bg-white/[0.04] p-3">
                    <div className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: p.color }} />
                    <span className="text-sm text-white">{p.name} {p.id === socket?.id ? '(You)' : ''}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {lobbyState === 'countdown' && (
          <div className="flex flex-col items-center justify-center space-y-6 py-20">
            <h2 className="text-2xl text-slate-300">Get Ready!</h2>
            <div className="animate-pulse font-code text-8xl font-bold text-[#4f8dfd]">
              {countdown}
            </div>
          </div>
        )}

        {(lobbyState === 'racing' || lobbyState === 'finished') && (
          <div className="space-y-8">
            <div className="space-y-5 rounded-2xl border border-white/[0.08] bg-[#060b16] p-6">
              {players.map((p) => (
                <div key={p.id} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span style={{ color: p.color }} className="font-semibold">
                      {p.name} {p.id === socket?.id ? '(You)' : ''}
                    </span>
                    <span className="font-code text-slate-400">{p.wpm} WPM</span>
                  </div>
                  <div className="h-3.5 overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className="h-full transition-all duration-300 ease-out"
                      style={{ width: `${p.progress}%`, backgroundColor: p.color }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {lobbyState === 'racing' ? (
              <div
                onClick={() => {
                  if (window.innerWidth < 1024) mobileInputRef.current?.focus();
                }}
                className="rounded-2xl border border-white/[0.1] bg-[#060b16] p-6 shadow-2xl"
              >
                <TypingArea
                  text={sentence}
                  typed={typed}
                  currentIndex={currentIndex}
                  finished={typingFinished}
                />
              </div>
            ) : (
              <div className="space-y-5 rounded-2xl border border-white/[0.1] bg-[#060b16] p-8 text-center">
                <Trophy className="mx-auto h-10 w-10 text-[#ffcf4a]" />
                <h2 className="text-3xl font-bold text-white">Race Finished!</h2>
                {winner && (
                  <p className="text-lg text-slate-300">
                    Leader: <span style={{ color: winner.color }} className="font-bold">{winner.name}</span> ({winner.wpm} WPM · {accuracy}% acc)
                  </p>
                )}
                <div className="flex flex-wrap justify-center gap-3">
                  <Button onClick={startGhostRace}>Race Again</Button>
                  <Button variant="secondary" onClick={exitToMenu}>Back to Lobby</Button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
