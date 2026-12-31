"use client";

import { useState, useEffect, useRef } from 'react';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { pickNextNonRepeating } from '@/lib/textPool';
import { recordGameSession } from '@/lib/recordGameSession';
import { Eye, EyeOff, Mic, MicOff, RotateCcw, Trash2, Volume2 } from 'lucide-react';

const DICTATION_DRILLS = [
  'Precision builds lasting velocity when every keystroke lands on rhythm.',
  'Clean architecture keeps complex pipelines readable and predictable.',
  'Maintain relaxed wrists and let consistent cadence set your pace.',
  'Database migrations should remain reversible and verified in staging.',
  'Automated test suites protect core user flows before every release.',
  'Read two words ahead so your fingers anticipate transitions without rushing.',
  'Latency spikes often trace back to unindexed queries or chatty network loops.',
  'Consistent spacing around punctuation sharpens fluency on technical specs.',
  'Focus on zero errors through the first line, then accelerate smoothly.',
  'Asynchronous handlers must clear timers cleanly when components unmount.',
  'Encrypted session cookies safeguard account identity across page reloads.',
  'Short deliberate practice blocks outperform marathon sessions with sloppy form.',
  'TypeScript interfaces document data shapes cleanly across client and server.',
  'Balanced ergonomics keep shoulders relaxed during long coding sprints.',
  'Cache invalidation stays predictable when each resource owns a single source.',
  'Edge workers serve lightweight responses within milliseconds of request arrival.',
  'Strong muscle memory relies on uniform finger reach rather than raw force.',
  'Schema validation catches malformed payloads before touching persistent tables.',
  'Steady breathing calms nervous hesitation under tight race countdowns.',
  'Compact pure helper functions keep complex transformations straightforward to audit.',
  'Keyboard mastery removes friction between engineering thought and working code.',
  'Monitor tail latency alongside averages to spot real user bottlenecks early.',
  'Rate limiters defend public endpoints cleanly against sudden automated bursts.',
  'Intentional rhythm turns tricky symbol clusters into effortless keystrokes.',
];

export default function DictationPage() {
  const [mode, setMode] = useState<'listen' | 'speak'>('listen');
  const [activePrompt, setActivePrompt] = useState<string>(DICTATION_DRILLS[0]);
  const [typedDrill, setTypedDrill] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [rate, setRate] = useState<number>(0.95);
  const [showHint, setShowHint] = useState(false);

  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [speechSupported, setSpeechSupported] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const startTimeRef = useRef<number | null>(null);
  const savedPromptRef = useRef<string | null>(null);

  useEffect(() => {
    setActivePrompt(pickNextNonRepeating(DICTATION_DRILLS, DICTATION_DRILLS[0]));
    if (typeof window !== 'undefined') {
      // @ts-ignore
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setSpeechSupported(false);
      }
    }
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakPrompt = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setError('Audio speech synthesis is unavailable in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(activePrompt);
    utterance.rate = rate;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const handleNextPrompt = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
    setActivePrompt((prev) => pickNextNonRepeating(DICTATION_DRILLS, prev));
    setTypedDrill('');
    setShowHint(false);
    startTimeRef.current = null;
    savedPromptRef.current = null;
  };

  const toggleListening = () => {
    if (listening) stopListening();
    else startListening();
  };

  const startListening = () => {
    if (typeof window === 'undefined') return;
    // @ts-ignore
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      setError('Microphone SpeechRecognition is unsupported in this browser. Use Listen & Type mode instead.');
      return;
    }
    setError(null);
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          setTranscript((prev) => prev + event.results[i][0].transcript + ' ');
        }
      }
    };
    recognition.onerror = (event: any) => setError(`Speech error: ${event.error}`);
    recognition.onend = () => setListening(false);
    recognition.start();
    setListening(true);
    // @ts-ignore
    window._activeRecognition = recognition;
  };

  const stopListening = () => {
    // @ts-ignore
    const recognition = window._activeRecognition;
    if (recognition) recognition.stop();
    setListening(false);
  };

  const normalizedPrompt = activePrompt.trim().toLowerCase();
  const normalizedTyped = typedDrill.trim().toLowerCase();

  const promptWords = normalizedPrompt.split(/\s+/);
  const typedWords = normalizedTyped ? normalizedTyped.split(/\s+/) : [];
  const matchedWords = typedWords.filter((w, idx) => w === promptWords[idx]).length;
  const accuracy = typedWords.length === 0 ? 100 : Math.round((matchedWords / typedWords.length) * 100);
  const completed = normalizedTyped === normalizedPrompt;

  const elapsedMs = startTimeRef.current ? Math.max(1000, Date.now() - startTimeRef.current) : 0;
  const wpm =
    typedDrill.length > 0 && elapsedMs > 0
      ? Math.round((typedDrill.length / 5) / (elapsedMs / 60000))
      : 0;

  useEffect(() => {
    if (!completed || savedPromptRef.current === activePrompt) return;
    savedPromptRef.current = activePrompt;
    recordGameSession({
      gameId: 'dictation',
      wpm,
      accuracy,
      errors: Math.max(0, promptWords.length - matchedWords),
      durationMs: Math.max(1500, elapsedMs),
    });
  }, [completed, activePrompt, wpm, accuracy, promptWords.length, matchedWords, elapsedMs]);

  return (
    <div
      style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
      className="flex min-h-screen flex-col bg-[#02050b] text-slate-100"
    >
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 pb-16 pt-28 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div>
            <p className="font-code text-xs uppercase tracking-[0.2em] text-[#00d4b8]">
              Audio &amp; Voice Training
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">Dictation Practice</h1>
            <p className="mt-2 text-sm text-slate-400">
              Train auditory recall by listening and typing spoken prompts without peeking, or capture live microphone dictation.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode('listen')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'listen'
                  ? 'bg-[#4f8dfd] text-white'
                  : 'border border-white/10 bg-white/[0.04] text-slate-300'
              }`}
            >
              Listen &amp; Type
            </button>
            <button
              type="button"
              onClick={() => setMode('speak')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'speak'
                  ? 'bg-[#00d4b8] text-slate-950'
                  : 'border border-white/10 bg-white/[0.04] text-slate-300'
              }`}
            >
              Voice Capture
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
            {error}
          </div>
        )}

        {mode === 'listen' ? (
          <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#060b16] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="primary" onClick={speakPrompt}>
                  <Volume2 className="mr-2 h-4 w-4" />
                  {speaking ? 'Speaking...' : 'Play Spoken Prompt'}
                </Button>
                <Button variant="secondary" onClick={handleNextPrompt}>
                  <RotateCcw className="mr-2 h-3.5 w-3.5" />
                  Next Prompt
                </Button>
                <Button variant="secondary" onClick={() => setShowHint((h) => !h)}>
                  {showHint ? <EyeOff className="mr-2 h-3.5 w-3.5" /> : <Eye className="mr-2 h-3.5 w-3.5" />}
                  {showHint ? 'Hide Text' : 'Reveal Hint'}
                </Button>
              </div>
              <div className="flex items-center gap-3 font-code text-xs text-slate-300">
                <select
                  aria-label="Speech playback speed"
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                  className="rounded-lg border border-white/12 bg-[#02050b] px-2 py-1 text-xs text-slate-200 outline-none"
                >
                  <option value={0.8}>0.8x Slow</option>
                  <option value={0.95}>1.0x Normal</option>
                  <option value={1.15}>1.15x Fast</option>
                </select>
                <span>
                  WPM: <strong className="text-[#4f8dfd]">{wpm}</strong>
                </span>
                <span>
                  Acc: <strong className="text-[#00d4b8]">{accuracy}%</strong>
                </span>
              </div>
            </div>

            {showHint && (
              <div className="rounded-xl border border-white/[0.08] bg-[#030711] p-3.5 text-xs text-slate-300">
                <span className="font-code uppercase tracking-wider text-slate-500">Hint: </span>
                {activePrompt}
              </div>
            )}

            <textarea
              rows={4}
              value={typedDrill}
              onChange={(e) => {
                if (!startTimeRef.current && e.target.value.length > 0) {
                  startTimeRef.current = Date.now();
                }
                setTypedDrill(e.target.value);
              }}
              placeholder="Click 'Play Spoken Prompt' and type what you hear from memory..."
              className="w-full rounded-xl border border-white/12 bg-[#02050b] p-4 font-code text-sm text-white placeholder:text-slate-500 focus:border-[#4f8dfd] focus:outline-none"
            />

            {completed && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#00d4b8]/35 bg-[#00d4b8]/10 px-4 py-3 text-sm font-medium text-[#00d4b8]">
                <span>Exact match at {wpm} WPM ({accuracy}% accuracy)!</span>
                <Button variant="primary" onClick={handleNextPrompt}>
                  Next Prompt
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#060b16] p-6">
            {!speechSupported && (
              <p className="rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-xs text-amber-200">
                Live SpeechRecognition requires Chromium/Edge desktop with microphone access. Switch to &ldquo;Listen &amp; Type&rdquo; if unsupported.
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <Button variant={listening ? 'secondary' : 'primary'} onClick={toggleListening}>
                  {listening ? <MicOff className="mr-2 h-4 w-4" /> : <Mic className="mr-2 h-4 w-4" />}
                  {listening ? 'Stop' : 'Start'} Microphone Capture
                </Button>
                {listening && <span className="font-code text-xs text-[#00d4b8]">Listening...</span>}
              </div>
              {transcript && (
                <Button variant="secondary" onClick={() => setTranscript('')}>
                  <Trash2 className="mr-2 h-3.5 w-3.5" />
                  Clear
                </Button>
              )}
            </div>
            <div className="min-h-[180px] whitespace-pre-wrap rounded-xl border border-white/[0.08] bg-[#030711] p-4 text-sm text-slate-200">
              {transcript || <span className="text-slate-500">Your spoken transcription will appear here.</span>}
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
