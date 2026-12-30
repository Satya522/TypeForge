import DashboardV2, { type DashboardV2Props } from '@/components/dashboard/DashboardV2';
import Footer from '@/components/Footer';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Dashboard V2 Preview',
  description: 'Interactive telemetry preview of the TypeForge Dashboard.',
};

export default function DashboardPreviewPage() {
  const mockData: DashboardV2Props = {
    progress: {
      streakDays: 12,
      streakLabel: 'DAY STREAK',
      topPercent: 'Top 5%',
      weekData: [true, true, true, true, true, true, false],
    },
    analytics: {
      accuracy: 96.2,
      accuracyChange: '+4.2%',
      avgSpeed: 84,
      speedChange: '+11 WPM',
      weakKeys: ['X', 'C', 'P'],
    },
    lessons: {
      steps: [
        { name: 'Beginner', status: 'completed' },
        { name: 'Rhythm', status: 'completed' },
        { name: 'Accuracy', status: 'active', percent: 74 },
        { name: 'Mastery', status: 'locked' },
      ],
      tags: ['Adaptive', 'Structured', 'Trackable'],
    },
    realtime: {
      wpm: 92,
      acc: 98,
      rhythm: 'Good',
      rhythmScore: 85,
    },
    practice: {
      modes: [
        { label: 'Code', active: false },
        { label: 'AI Prompts', active: true },
        { label: 'Dictation', active: false },
        { label: 'Sprint', active: false },
        { label: 'Focus', active: false },
      ],
      inputPlaceholder: 'Type a topic and press Enter -> /ai-practice',
    },
  };

  return (
    <div
      style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
      className="flex min-h-screen flex-col bg-[#02050b] text-slate-100"
    >
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-28 sm:px-6">
        <div className="mb-8">
          <p className="font-code text-xs uppercase tracking-[0.2em] text-[#4f8dfd]">
            Telemetry Concept
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">
            Dashboard V2 Preview
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Interactive telemetry card concepts highlighting momentum, weak keys, and quick-launch drills.
          </p>
        </div>
        <DashboardV2 {...mockData} />
      </main>
      <Footer />
    </div>
  );
}
