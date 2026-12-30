import Footer from '@/components/Footer';
import CustomPracticeForm from './CustomPracticeForm';
import type { Metadata } from 'next';

/**
 * Custom Practice page
 *
 * Allows users to paste or enter their own text for ad hoc typing practice.
 * Once the user clicks "Start Practice", the typing engine runs through
 * the provided text and displays live metrics.
 */
export const metadata: Metadata = {
  title: 'Custom Practice',
  description: 'Practice typing with your own custom passages and targeted drills.',
};

export const dynamic = 'force-dynamic';

export default async function CustomPracticePage() {
  return (
    <div
      style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
      className="flex min-h-screen flex-col bg-[#02050b] text-slate-100"
    >
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16 pt-28 sm:px-6">
        <div className="mb-6">
          <p className="font-code text-xs uppercase tracking-[0.2em] text-[#00d4b8]">
            Custom Session Builder
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">Custom Practice</h1>
          <p className="mt-2 text-sm text-slate-400">
            Paste any passage, documentation excerpt, or code snippet to start an immediate drill.
          </p>
        </div>
        <CustomPracticeForm />
      </main>
      <Footer />
    </div>
  );
}
