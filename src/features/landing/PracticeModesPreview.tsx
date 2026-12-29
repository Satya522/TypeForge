"use client";

import { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Code2, FileText, Mic, Sparkles, Trophy } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const practiceModes = [
  {
    href: '/custom-practice',
    title: 'Custom Practice',
    description: 'Paste your own text and drill the exact patterns you want to improve.',
    tag: 'Flexible',
    signal: 'Target weak words',
    metric: 'Custom drill',
    preview: 'text',
    icon: FileText,
    accent: '#4f8dfd',
  },
  {
    href: '/code-practice',
    title: 'Code Practice',
    description: 'Stay sharp with syntax-heavy snippets built for developer muscle memory.',
    tag: 'Developer',
    signal: 'Syntax rhythm',
    metric: 'TS · JS · Py',
    preview: 'code',
    icon: Code2,
    accent: '#6fa7ff',
  },
  {
    href: '/ai-practice',
    title: 'AI Practice',
    description: 'Generate fresh prompts, passages, and targeted challenges on demand.',
    tag: 'Adaptive',
    signal: 'Instant drills',
    metric: 'AI prompt',
    preview: 'ai',
    icon: Sparkles,
    accent: '#7b61ff',
  },
  {
    href: '/dictation',
    title: 'Dictation',
    description: 'Improve listening, punctuation, and rhythm through spoken input drills.',
    tag: 'Listening',
    signal: 'Audio recall',
    metric: 'Voice input',
    preview: 'wave',
    icon: Mic,
    accent: '#5bd2ff',
  },
  {
    href: '/race',
    title: 'Race',
    description: 'Push speed and composure in competitive runs built for quick reactions.',
    tag: 'Competitive',
    signal: 'Pressure run',
    metric: 'Live sprint',
    preview: 'race',
    icon: Trophy,
    accent: '#dfe9ff',
  },
] as const;

function ModeSignal({ type, accent }: { type: (typeof practiceModes)[number]['preview']; accent: string }) {
  if (type === 'code') {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          <span className="font-code ml-3 text-[11px] text-slate-500">session.ts</span>
        </div>
        <div className="font-code space-y-2.5 text-sm leading-relaxed text-slate-300">
          <div>
            <span style={{ color: accent }}>const</span> speed = precision + rhythm;
          </div>
          <div>
            <span className="text-slate-500">if</span> (errors &lt; 2) pushPace();
          </div>
          <div>
            <span style={{ color: accent }}>await</span> streak.commit(&#39;clean&#39;);
          </div>
        </div>
        <div className="h-1.5 w-3/4 rounded-full" style={{ background: `linear-gradient(90deg, ${accent}, transparent)` }} />
      </div>
    );
  }

  if (type === 'ai') {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em]" style={{ color: accent }}>
          <Sparkles className="h-4 w-4" />
          Prompt Engine
        </div>
        <p className="font-code border-l-2 pl-4 text-sm leading-relaxed text-slate-200" style={{ borderColor: accent }}>
          &#47;&#47; Generate focused drill targeting bottom-row symbols &amp; steady burst cadence
        </p>
        <div className="flex flex-wrap gap-3 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
          <span>· focus</span>
          <span>· speed</span>
          <span>· symbols</span>
        </div>
      </div>
    );
  }

  if (type === 'wave') {
    return (
      <div className="space-y-5">
        <div className="flex h-24 items-end gap-2.5">
          {[32, 58, 42, 76, 52, 86, 46, 68, 38, 62, 44].map((height, index) => (
            <motion.span
              key={`${height}-${index}`}
              className="w-full rounded-full"
              style={{ background: `linear-gradient(180deg, ${accent}, ${accent}33)`, height }}
              animate={{ scaleY: [0.68, 1, 0.74] }}
              transition={{ duration: 1.15, repeat: Infinity, delay: index * 0.07, ease: 'easeInOut' }}
            />
          ))}
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
          Spoken cadence synced to live accuracy checks
        </p>
      </div>
    );
  }

  if (type === 'race') {
    return (
      <div className="divide-y divide-white/[0.06]">
        {[
          ['01', 'You', '94 WPM', true],
          ['02', 'Nora', '89 WPM', false],
          ['03', 'Kai', '84 WPM', false],
        ].map(([rank, name, stat, highlight]) => (
          <div key={String(rank)} className="flex items-center justify-between gap-4 py-3 text-sm">
            <span className="font-black tabular-nums" style={{ color: highlight ? accent : '#64748b' }}>
              {rank}
            </span>
            <span className={`flex-1 font-bold ${highlight ? 'text-white' : 'text-slate-400'}`}>{name}</span>
            <span className="font-black tabular-nums text-slate-300">{stat}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {[92, 74, 86].map((width, index) => (
        <div key={width} className="h-2.5 overflow-hidden rounded-full bg-white/[0.06]">
          <motion.div
            className="h-full rounded-full"
            style={{ background: `linear-gradient(90deg, ${accent}66, ${accent})` }}
            initial={{ width: '0%' }}
            animate={{ width: `${width}%` }}
            transition={{ duration: 0.75, delay: index * 0.08 }}
          />
        </div>
      ))}
      <div className="flex items-center justify-between pt-1 text-[11px] font-black uppercase tracking-[0.18em] text-slate-400">
        <span>Pattern lock</span>
        <span style={{ color: accent }}>Ready</span>
      </div>
    </div>
  );
}

export default function PracticeModesPreview() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(1);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.pm-row',
        { x: -18, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.07,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.pm-row', start: 'top 88%', once: true },
        },
      );
    }, sectionRef.current);
    return () => ctx.revert();
  }, []);

  const activeMode = practiceModes[activeIndex];
  const ActiveIcon = activeMode.icon;

  return (
    <section ref={sectionRef} data-motion-skip className="relative py-14 sm:py-18 lg:py-22">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[#02050b]" />

      <div className="section-shell">
        {/* Header */}
        <motion.div
          className="pm-heading mb-10 flex flex-col justify-between gap-6 lg:mb-12 lg:flex-row lg:items-end"
          initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#9f7bff]/30 bg-[#130b2a]/60 px-3.5 py-1.5 shadow-[0_0_24px_rgba(123,97,255,0.14)]">
              <Sparkles className="h-3.5 w-3.5 text-[#a78bfa]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#d8ccff]">Practice Modes</span>
            </div>
            <h2 className="text-[clamp(1.9rem,3.6vw,3.15rem)] font-black leading-[1.08] tracking-tight text-white">
              Switch the drill.{' '}
              <span className="bg-gradient-to-r from-[#a78bfa] via-[#c084fc] to-[#5bd2ff] bg-clip-text text-transparent">
                Keep the momentum.
              </span>
            </h2>
          </div>

          <div className="flex max-w-md flex-col items-start gap-4 lg:items-end lg:text-right">
            <p className="text-sm leading-relaxed text-[#a9b4cf]">
              Custom text, developer code, AI prompts, dictation, and competitive races tuned for the exact skill you want next.
            </p>
            <Link
              href="/practice"
              className="group inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#cbd5e1] transition-all hover:border-[#a78bfa]/40 hover:bg-[#a78bfa]/10 hover:text-white"
            >
              Explore all modes
              <ArrowRight className="h-3.5 w-3.5 text-[#a78bfa] transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </motion.div>

        {/* Borderless 2-column Interactive Studio */}
        <div className="grid items-stretch gap-8 border-y border-white/[0.07] py-6 lg:grid-cols-[minmax(0,1fr)_1px_minmax(0,1.05fr)] lg:gap-10 lg:py-8">
          {/* Left: Clean hairline mode selector list */}
          <div className="divide-y divide-white/[0.06]">
            {practiceModes.map((mode, index) => {
              const Icon = mode.icon;
              const isSelected = activeIndex === index;

              return (
                <div
                  key={mode.title}
                  className="pm-row"
                  style={{ opacity: 0 }}
                  onMouseEnter={() => setActiveIndex(index)}
                >
                  <Link
                    href={mode.href}
                    onFocus={() => setActiveIndex(index)}
                    className="group relative flex items-center justify-between gap-4 py-4 transition-colors hover:![transform:none] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70 sm:py-5"
                  >
                    {/* Active left accent bar */}
                    <span
                      className="absolute left-0 top-3 bottom-3 w-[2px] rounded-full transition-opacity duration-300"
                      style={{
                        opacity: isSelected ? 1 : 0,
                        backgroundColor: mode.accent,
                        boxShadow: `0 0 12px ${mode.accent}`,
                      }}
                    />

                    <div className="flex min-w-0 items-start gap-4 pl-4">
                      <Icon
                        className="mt-1 h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110"
                        style={{ color: isSelected ? mode.accent : '#64748b' }}
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className={`text-lg font-black transition-colors sm:text-xl ${isSelected ? 'text-white' : 'text-slate-300 group-hover:text-white'}`}>
                            {mode.title}
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: isSelected ? mode.accent : '#64748b' }}>
                            {mode.tag}
                          </span>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-slate-400 transition-colors group-hover:text-slate-300">
                          {mode.description}
                        </p>
                      </div>
                    </div>

                    <ArrowRight
                      className={`h-4 w-4 shrink-0 transition-all duration-200 group-hover:translate-x-1 ${isSelected ? 'opacity-100' : 'opacity-30 group-hover:opacity-100'}`}
                      style={{ color: mode.accent }}
                    />
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Center luminous divider */}
          <div
            aria-hidden="true"
            className="relative mx-auto hidden w-px items-center justify-center bg-gradient-to-b from-transparent via-white/[0.14] to-transparent lg:flex"
          >
            <span
              className="h-1.5 w-1.5 rounded-full transition-colors duration-300"
              style={{
                backgroundColor: activeMode.accent,
                boxShadow: `0 0 12px ${activeMode.accent}`,
              }}
            />
          </div>

          {/* Right: Open borderless ambient preview stage */}
          <div className="relative flex flex-col justify-between py-2 sm:px-2">
            <div
              className="pointer-events-none absolute inset-0 -z-10 transition-all duration-500"
              style={{
                background: `radial-gradient(ellipse 75% 65% at 50% 45%, ${activeMode.accent}1a, transparent 74%)`,
              }}
            />

            <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
              <div className="flex items-center gap-3">
                <ActiveIcon className="h-5 w-5" style={{ color: activeMode.accent }} />
                <div>
                  <span className="block text-[10px] font-black uppercase tracking-[0.24em] text-slate-500">
                    Mode 0{activeIndex + 1} · {activeMode.signal}
                  </span>
                  <h3 className="text-xl font-black text-white">{activeMode.title}</h3>
                </div>
              </div>
              <span className="text-xs font-bold uppercase tracking-[0.16em]" style={{ color: activeMode.accent }}>
                {activeMode.metric}
              </span>
            </div>

            <div className="my-auto py-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeMode.title}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                >
                  <ModeSignal type={activeMode.preview} accent={activeMode.accent} />
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.06] pt-4">
              <span className="text-xs text-slate-400">Hover or select any mode on the left to preview</span>
              <Link
                href={activeMode.href}
                className="group inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.14em] text-white transition-colors"
              >
                Start {activeMode.title}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" style={{ color: activeMode.accent }} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
