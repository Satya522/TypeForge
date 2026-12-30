import Footer from '@/components/Footer';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'VR Typing Lab',
  description: 'Spatial 3D holographic keyboard concept for VR headsets on TypeForge.',
};

export default function VRLabPage() {
  return (
    <div
      style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
      className="flex min-h-screen flex-col bg-[#02050b] text-slate-100"
    >
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 pb-16 pt-28 sm:px-6">
        <span className="inline-flex rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-code text-[11px] uppercase tracking-[0.2em] text-amber-300">
          Concept Lab · Coming Soon
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-white">VR Typing Lab</h1>
        <p className="max-w-prose text-sm leading-relaxed text-slate-300 sm:text-base">
          Imagine practicing typing on a low-latency spatial keyboard floating inside a distraction-free 3D workspace built for standalone headsets.
        </p>
        <p className="max-w-prose text-sm leading-relaxed text-slate-400 sm:text-base">
          This lab is currently in the concept phase. While WebXR spatial input matures, build clean speed today across TypeForge&apos;s arcade and developer modes.
        </p>
        <Link
          href="/games"
          className="inline-flex items-center rounded-full bg-[#4f8dfd] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3b7ef6]"
        >
          Play Arcade Games Today
        </Link>
      </main>
      <Footer />
    </div>
  );
}
