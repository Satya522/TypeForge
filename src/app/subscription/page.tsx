"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Footer from '@/components/Footer';
import { Check, Crown, Sparkles, Zap } from 'lucide-react';

const FREE_FEATURES = [
  'All structured learning paths & home-row lessons',
  'All 12 arcade typing games & Zen Garden',
  'Code Practice, Custom Passages & Dictation',
  'Personal WPM & accuracy telemetry analytics',
];

const PRO_FEATURES = [
  'Unlimited AI adaptive passages & error diagnostics',
  'Per-finger flight-time latency heatmaps',
  'Custom cloud themes, keystroke audio packs & exports',
  'Priority tournament brackets & verified badges',
];

export default function SubscriptionPage() {
  const [joinedWaitlist, setJoinedWaitlist] = useState(false);
  const [email, setEmail] = useState('');

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem('typeforge-pro-waitlist');
      if (saved) {
        setEmail(saved);
        setJoinedWaitlist(true);
      }
    } catch {
      // ignore storage access issues
    }
  }, []);

  const handleWaitlist = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    setEmail(trimmed);
    setJoinedWaitlist(true);
    try {
      window.localStorage.setItem('typeforge-pro-waitlist', trimmed);
    } catch {
      // ignore storage access issues
    }
  };

  return (
    <div
      style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
      className="flex min-h-screen flex-col bg-[#02050b] text-slate-100"
    >
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-20 pt-28 sm:px-6">
        <div className="mb-12 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#4f8dfd]/30 bg-[#4f8dfd]/10 px-3.5 py-1 font-code text-[11px] uppercase tracking-[0.2em] text-[#4f8dfd]">
            <Crown className="h-3.5 w-3.5" />
            Plans & Membership
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Everything you need is free right now.
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
            Core training, code drills, games, and progression are open to all typists. TypeForge Pro billing is not open yet — join early access notifications below.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Free Tier */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#060b16] p-7">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">Standard</h2>
                <span className="rounded-full border border-[#00d4b8]/30 bg-[#00d4b8]/10 px-3 py-1 font-code text-[10px] font-semibold uppercase tracking-wider text-[#00d4b8]">
                  Active
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-400">Complete daily typing engine for solo learners and developers.</p>
              <p className="mt-5 font-code text-3xl font-bold text-white">
                $0 <span className="text-xs font-normal text-slate-500">/ forever</span>
              </p>

              <ul className="mt-6 space-y-3 text-sm text-slate-300">
                {FREE_FEATURES.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#00d4b8]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href="/practice"
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3 text-sm font-semibold text-white transition-colors hover:border-[#4f8dfd]/50 hover:bg-[#4f8dfd]/15"
            >
              <Zap className="h-4 w-4 text-[#00d4b8]" />
              Start Practicing Free
            </Link>
          </div>

          {/* Pro Tier Waitlist */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#4f8dfd]/35 bg-gradient-to-b from-[#0a1326] to-[#060b16] p-7 shadow-[0_0_50px_rgba(79,141,253,0.1)]">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">TypeForge Pro</h2>
                <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 font-code text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                  Coming Soon
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-400">Advanced diagnostics and customizable audio/telemetry perks.</p>
              <p className="mt-5 font-code text-3xl font-bold text-white">
                TBA <span className="text-xs font-normal text-slate-500">/ early access waitlist</span>
              </p>

              <ul className="mt-6 space-y-3 text-sm text-slate-300">
                {PRO_FEATURES.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#4f8dfd]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {joinedWaitlist ? (
              <div className="mt-8 rounded-xl border border-[#00d4b8]/35 bg-[#00d4b8]/10 px-4 py-3 text-center text-sm font-medium text-[#00d4b8]">
                Interest saved for <span className="font-semibold text-white">{email}</span>. TypeForge Pro billing is not live yet — all Pro-slotted features remain free while in preview.
              </div>
            ) : (
              <form onSubmit={handleWaitlist} className="mt-8 flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  aria-label="Email for TypeForge Pro waitlist"
                  className="flex-1 rounded-xl border border-white/15 bg-[#02050b]/80 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#4f8dfd] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#4f8dfd] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3b7ef6]"
                >
                  Notify Me
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
