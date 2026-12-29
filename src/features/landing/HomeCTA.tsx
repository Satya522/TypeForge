"use client";

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Gauge, Keyboard, Rocket, Sparkles, Target } from 'lucide-react';

const trainingSignals = [
  {
    href: '/learn/beginner',
    label: 'Start clean',
    detail: 'Guided lessons put posture, rhythm, and reach in order first.',
    kicker: '01 · Foundation',
    icon: BookOpen,
    color: '#4f8dfd',
  },
  {
    href: '/practice',
    label: 'Drill sharp',
    detail: 'Switch into custom text, code, AI prompts, dictation, or race pressure.',
    kicker: '02 · 5 Modes',
    icon: Keyboard,
    color: '#a78bfa',
  },
  {
    href: '/analytics',
    label: 'Raise pace',
    detail: 'Use analytics to fix drift before you push for raw speed.',
    kicker: '03 · 98% Goal',
    icon: Gauge,
    color: '#55f0a3',
  },
] as const;

export default function HomeCTA() {
  return (
    <section data-motion-skip className="relative overflow-hidden py-14 sm:py-18 lg:py-22">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[#02050b]" />
      {/* Soft ambient radial glow that fades smoothly into #02050b with no hard box edge */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(ellipse_58%_50%_at_50%_0%,rgba(255,207,74,0.08),transparent_72%)]" />

      <div className="section-shell">
        <motion.div
          className="relative mx-auto max-w-3xl text-center"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#ffcf4a]/30 bg-[#241a05]/45 px-3.5 py-1.5 shadow-[0_0_24px_rgba(255,207,74,0.14)] backdrop-blur-xl">
            <Rocket className="h-3.5 w-3.5 text-[#ffcf4a]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#ffe9a8]">Start Your Training</span>
          </div>

          <h2 className="text-[clamp(1.95rem,3.8vw,3.3rem)] font-black leading-[1.08] tracking-tight text-white">
            Start clean.{' '}
            <span className="bg-gradient-to-r from-[#ffe98d] via-[#ffcf4a] to-[#f59e0b] bg-clip-text text-transparent">
              Build real speed
            </span>{' '}
            without guessing.
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#aeb8cb] sm:text-base">
            Lessons, practice modes, and analytics work together so every session gives you a clear next move.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <Link
              href="/learn"
              className="group relative inline-flex min-h-[3.2rem] w-full items-center justify-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-b from-[#ffe074] to-[#f5b718] px-7 text-xs font-black uppercase tracking-[0.14em] text-[#171000] shadow-[0_14px_40px_rgba(255,207,74,0.28),inset_0_1px_0_rgba(255,255,255,0.65)] transition-transform duration-300 hover:-translate-y-0.5 sm:w-auto"
            >
              <span className="relative z-10">Explore Learning Paths</span>
              <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              <span className="absolute inset-0 translate-x-[-110%] bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-700 group-hover:translate-x-[110%]" />
            </Link>

            <Link
              href="/practice"
              className="group inline-flex min-h-[3.2rem] w-full items-center justify-center gap-2.5 rounded-full border border-white/[0.12] bg-white/[0.04] px-7 text-xs font-black uppercase tracking-[0.14em] text-slate-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#a78bfa]/40 hover:bg-white/[0.07] hover:text-white sm:w-auto"
            >
              Open Practice Modes
              <Sparkles className="h-4 w-4 text-[#a78bfa] transition-transform duration-300 group-hover:rotate-12" />
            </Link>

            <Link
              href="/analytics"
              className="group inline-flex min-h-[3.2rem] w-full items-center justify-center gap-2.5 rounded-full border border-white/[0.12] bg-white/[0.04] px-7 text-xs font-black uppercase tracking-[0.14em] text-slate-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#55f0a3]/40 hover:bg-white/[0.07] hover:text-white sm:w-auto"
            >
              View Analytics
              <Target className="h-4 w-4 text-[#55f0a3] transition-transform duration-300 group-hover:scale-110" />
            </Link>
          </div>
        </motion.div>

        {/* Borderless 3-column progression strip */}
        <motion.div
          className="relative mt-14 grid divide-y divide-white/[0.07] border-t border-white/[0.07] lg:grid-cols-3 lg:divide-x lg:divide-y-0"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-8% 0px' }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
        >
          {trainingSignals.map((signal) => {
            const Icon = signal.icon;
            return (
              <Link
                key={signal.label}
                href={signal.href}
                className="group relative flex flex-col justify-between px-2 py-7 hover:![transform:none] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70 sm:px-6 lg:px-8"
              >
                <div
                  className="pointer-events-none absolute inset-x-6 top-0 h-px opacity-0 transition-opacity duration-300 group-hover:opacity-80"
                  style={{ background: `linear-gradient(90deg, transparent, ${signal.color}, transparent)` }}
                />

                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" style={{ color: signal.color }} />
                    <span className="text-[11px] font-black uppercase tracking-[0.22em] text-slate-400">
                      {signal.kicker}
                    </span>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 opacity-45 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100"
                    style={{ color: signal.color }}
                  />
                </div>

                <div className="mt-4">
                  <h3 className="text-xl font-black tracking-normal text-white">{signal.label}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400 transition-colors duration-300 group-hover:text-slate-300">
                    {signal.detail}
                  </p>
                </div>
              </Link>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
