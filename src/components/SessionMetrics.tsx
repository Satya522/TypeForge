interface SessionMetricsProps {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  progress: number;
  elapsedMs: number;
}

export default function SessionMetrics({ wpm, rawWpm, accuracy, progress, elapsedMs }: SessionMetricsProps) {
  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };
  return (
    <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-5">
      <div className="rounded-xl border border-white/[0.08] bg-[#060b16] p-4">
        <p className="font-code text-[10px] uppercase tracking-[0.18em] text-slate-400">WPM</p>
        <p className="mt-1 font-code text-2xl font-bold text-[#4f8dfd]">{wpm}</p>
      </div>
      <div className="rounded-xl border border-white/[0.08] bg-[#060b16] p-4">
        <p className="font-code text-[10px] uppercase tracking-[0.18em] text-slate-400">Raw WPM</p>
        <p className="mt-1 font-code text-2xl font-bold text-slate-200">{rawWpm}</p>
      </div>
      <div className="rounded-xl border border-white/[0.08] bg-[#060b16] p-4">
        <p className="font-code text-[10px] uppercase tracking-[0.18em] text-slate-400">Accuracy</p>
        <p className="mt-1 font-code text-2xl font-bold text-[#00d4b8]">{accuracy}%</p>
      </div>
      <div className="rounded-xl border border-white/[0.08] bg-[#060b16] p-4">
        <p className="font-code text-[10px] uppercase tracking-[0.18em] text-slate-400">Progress</p>
        <p className="mt-1 font-code text-2xl font-bold text-[#a78bfa]">{progress}%</p>
      </div>
      <div className="col-span-2 rounded-xl border border-white/[0.08] bg-[#060b16] p-4 sm:col-span-1">
        <p className="font-code text-[10px] uppercase tracking-[0.18em] text-slate-400">Elapsed</p>
        <p className="mt-1 font-code text-2xl font-bold text-[#ffcf4a]">{formatTime(elapsedMs)}</p>
      </div>
    </div>
  );
}
