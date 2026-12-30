import Footer from '@/components/Footer';
import CodeEditorClient from '@/components/CodeEditorClient';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Code Editor',
  description: 'Practise typing code with real-time syntax highlighting and dynamic practise sessions.',
};

export default function CodeEditorPage() {
  return (
    <div
      style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
      className="flex min-h-screen flex-col bg-[#02050b] text-slate-100"
    >
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 pb-16 pt-28 sm:px-6">
        <div>
          <p className="font-code text-xs uppercase tracking-[0.2em] text-[#4f8dfd]">
            Developer Sandbox
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">Code Editor</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Write or paste your favourite code snippets, inspect live syntax highlighting, and launch a typing drill immediately.
          </p>
        </div>
        <CodeEditorClient />
      </main>
      <Footer />
    </div>
  );
}
