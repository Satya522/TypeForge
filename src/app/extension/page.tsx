import Footer from '@/components/Footer';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Browser Extension',
  description: 'Bring typing practice to any webpage with our upcoming Chrome and Firefox extension.',
};

export default function ExtensionPage() {
  return (
    <div
      style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
      className="flex min-h-screen flex-col bg-[#02050b] text-slate-100"
    >
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-5 px-4 pb-16 pt-28 sm:px-6">
        <span className="inline-flex rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-code text-[11px] uppercase tracking-[0.2em] text-amber-300">
          Coming Soon
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-white">Browser Extension</h1>
        <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
          Our upcoming Chrome &amp; Firefox extension will let you convert any highlighted webpage text—documentation, articles, or code blocks—into an instant TypeForge typing drill.
        </p>
        <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
          Today, you can get the exact same workflow right away using Custom Practice. Follow project updates and source releases in our GitHub repository.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="https://github.com/Satya522/TypeForge"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center rounded-full bg-[#4f8dfd] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3b7ef6]"
          >
            View TypeForge on GitHub
          </Link>
          <Link
            href="/custom-practice"
            className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:border-white/30 hover:text-white"
          >
            Try Custom Practice Now
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
