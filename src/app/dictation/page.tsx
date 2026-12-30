"use client";

import { useState, useEffect } from 'react';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, RotateCcw, Volume2 } from 'lucide-react';

const DICTATION_DRILLS = [
  'Precision builds lasting velocity when every keystroke lands on rhythm.',
  'Clean architecture keeps complex pipelines readable and predictable.',
  'Maintain relaxed wrists and let consistent cadence set your pace.',
];

export default function DictationPage() {
  const [mode, setMode] = useState<'listen' | 'speak'>('listen');
  const [drillIndex, setDrillIndex] = useState(0);
  const [typedDrill, setTypedDrill] = useState('');
  const [speaking, setSpeaking] = useState(false);

  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [speechSupported, setSpeechSupported] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const activePrompt = DICTATION_DRILLS[drillIndex];

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // @ts-ignore
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setSpeechSupported(false);
      }
    }
  }, []);

  const speakPrompt = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setError('Audio speech synthesis is unavailable in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(activePrompt);
    utterance.rate = 0.95;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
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
      setError('Microphone SpeechRecognition is unsupported in this browser. Use Audio Dictation mode instead.');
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
  const matchedChars = Array.from(normalizedTyped).filter((ch, idx) => ch === normalizedPrompt[idx]).length;
  const accuracy = typedDrill.length === 0 ? 100 : Math.round((matchedChars / typedDrill.length) * 100);
  const completed = normalizedTyped === normalizedPrompt;

  return (
    <div
      style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
      className="flex min-h-screen flex-col bg-[#02050b] text-slate-100"
    >
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 pb-16 pt-28 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div>
            <p className="font-code text-xs uppercase tracking-[0.2em] text-[#00d4b8]">
              Audio & Voice Training
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">Dictation Practice</h1>
            <p className="mt-2 text-sm text-slate-400">
              Train auditory recall by listening and typing spoken prompts, or test microphone transcription where supported.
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
              Listen & Type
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
              <div className="flex items-center gap-3">
                <Button variant="primary" onClick={speakPrompt}>
                  <Volume2 className="mr-2 h-4 w-4" />
                  {speaking ? 'Speaking...' : 'Play Spoken Prompt'}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setDrillIndex((i) => (i + 1) % DICTATION_DRILLS.length);
                    setTypedDrill('');
                  }}
                >
                  <RotateCcw className="mr-2 h-3.5 w-3.5" />
                  Next Prompt
                </Button>
              </div>
              <span className="font-code text-xs text-slate-400">
                Accuracy: <strong className="text-[#00d4b8]">{accuracy}%</strong>
              </span>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-[#030711] p-3.5 text-xs text-slate-400">
              <span className="font-code uppercase tracking-wider text-slate-500">Reference hint: </span>
              {activePrompt}
            </div>

            <textarea
              rows={4}
              value={typedDrill}
              onChange={(e) => setTypedDrill(e.target.value)}
              placeholder="Click 'Play Spoken Prompt' and type what you hear..."
              className="w-full rounded-xl border border-white/12 bg-[#02050b] p-4 font-code text-sm text-white placeholder:text-slate-500 focus:border-[#4f8dfd] focus:outline-none"
            />

            {completed && (
              <div className="rounded-xl border border-[#00d4b8]/35 bg-[#00d4b8]/10 px-4 py-2.5 text-sm font-medium text-[#00d4b8]">
                Exact match! Click Next Prompt to continue.
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#060b16] p-6">
            {!speechSupported && (
              <p className="rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-xs text-amber-200">
                Live SpeechRecognition requires Chromium/Edge desktop with microphone access. Switch to &ldquo;Listen &amp; Type&rdquo; if your browser doesn&apos;t expose Web Speech Recognition.
              </p>
            )}
            <div className="flex items-center gap-4">
              <Button variant={listening ? 'secondary' : 'primary'} onClick={toggleListening}>
                {listening ? <MicOff className="mr-2 h-4 w-4" /> : <Mic className="mr-2 h-4 w-4" />}
                {listening ? 'Stop' : 'Start'} Microphone Capture
              </Button>
              {listening && <span className="font-code text-xs text-[#00d4b8]">Listening...</span>}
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
