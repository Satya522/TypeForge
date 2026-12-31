import Footer from '@/components/Footer';
import AIPracticeClient from '@/components/AIPracticeClient';

export const metadata = {
  title: 'AI Practice',
  description: 'Generate fresh practice passages tailored to your interests.',
};

export default function AIPracticePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#02050b] font-sans text-slate-100">
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 pb-16 pt-28 sm:px-6">
        <div>
          <p className="font-code text-xs uppercase tracking-[0.2em] text-[#4f8dfd]">
            Topic Passage Generator
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            AI Generated Practice
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Pick a category and drill non-repeating generated passages across sci-fi, finance, culinary craft, technology, and fantasy.
          </p>
        </div>
        <AIPracticeClient />
      </main>
      <Footer />
    </div>
  );
}
