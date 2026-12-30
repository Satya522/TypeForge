import Footer from '@/components/Footer';
import StoryModeClient from '@/components/StoryModeClient';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Story Mode',
  description: 'Embark on a branching adventure where your typing performance shapes the narrative.',
};

export default function StoryModePage() {
  return (
    <div
      style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
      className="flex min-h-screen flex-col bg-[#02050b] text-slate-100"
    >
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 pb-16 pt-28 sm:px-6">
        <div>
          <p className="font-code text-xs uppercase tracking-[0.2em] text-[#4f8dfd]">
            Narrative Typing
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">Adaptive Story Mode</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Branch through different chapters based on your live WPM. Maintain steady precision to uncover the hidden vault.
          </p>
        </div>
        <StoryModeClient />
      </main>
      <Footer />
    </div>
  );
}
