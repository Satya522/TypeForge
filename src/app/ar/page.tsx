import Footer from '@/components/Footer';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AR Typing Lab',
  description: 'Experimental WebXR camera keycap overlay concept for hand placement guidance.',
};

export default function ARPage() {
  return (
    <div
      style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
      className="flex min-h-screen flex-col bg-[#02050b] text-slate-100"
    >
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 pb-16 pt-28 sm:px-6">
        <span className="inline-flex rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-code text-[11px] uppercase tracking-[0.2em] text-amber-300">
          Experimental · Coming Soon
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-white">Augmented Reality Typing Lab</h1>
        <p className="max-w-prose text-sm leading-relaxed text-slate-300 sm:text-base">
          Augmented Reality (AR) can overlay a virtual keycap map directly above your physical keyboard via WebXR hand tracking to train finger alignment without glancing down.
        </p>
        <div className="rounded-2xl border border-white/[0.08] bg-[#060b16] p-6">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[#4f8dfd]">
            Planned Capabilities
          </h2>
          <ul className="list-disc list-inside space-y-2.5 text-sm text-slate-300">
            <li>Camera passthrough with aligned finger-to-column highlights.</li>
            <li>Live finger travel telemetry to reduce wrist strain.</li>
            <li>Gamified spatial drills anchored above your physical desk.</li>
          </ul>
        </div>
        <Link
          href="/posture"
          className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:border-[#4f8dfd]/50 hover:text-white"
        >
          Read Ergonomics &amp; Posture Guide
        </Link>
      </main>
      <Footer />
    </div>
  );
}
