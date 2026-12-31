import Footer from '@/components/Footer';
import CodePracticeClient from './CodePracticeClient';

export const metadata = {
  title: 'Code Practice',
  description: 'Practice typing real developer code snippets from curated packs or any public GitHub Gist.',
};

export default function CodePracticePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#02050b] font-sans text-slate-100">
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-16 pt-28 sm:px-6">
        <p className="font-code text-xs uppercase tracking-[0.2em] text-[#00d4b8]">
          Developer Syntax Drills
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Code Practice
        </h1>
        <p className="mt-2 mb-6 text-sm text-slate-400">
          Pick a curated TypeScript, Python, SQL, or Rust snippet—or load any public GitHub Gist—and drill it live with Enter newline support.
        </p>
        <CodePracticeClient />
      </main>
      <Footer />
    </div>
  );
}
