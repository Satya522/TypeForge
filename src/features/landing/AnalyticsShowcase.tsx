"use client";

import { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Activity, ArrowRight, Flame, Gauge, LineChart, Target, TrendingUp } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const trendData = [
  { day: 'Mon', wpm: 52, accuracy: 91 },
  { day: 'Tue', wpm: 58, accuracy: 93 },
  { day: 'Wed', wpm: 61, accuracy: 94 },
  { day: 'Thu', wpm: 66, accuracy: 96 },
  { day: 'Fri', wpm: 71, accuracy: 97 },
  { day: 'Sat', wpm: 74, accuracy: 97 },
  { day: 'Sun', wpm: 78, accuracy: 98 },
];

const metricItems = [
  { href: '/analytics', label: 'WPM', value: 78, suffix: '', detail: '+18% this week', color: '#4f8dfd', icon: Gauge },
  { href: '/analytics', label: 'Accuracy', value: 98, suffix: '%', detail: 'Target locked', color: '#55f0a3', icon: Target },
  { href: '/analytics', label: 'Consistency', value: 89, suffix: '%', detail: 'Stable rhythm', color: '#a78bfa', icon: Activity },
  { href: '/achievements', label: 'Streak', value: 14, suffix: '', detail: 'Days active', color: '#ffd43b', icon: Flame },
] as const;

const insightItems = [
  { href: '/practice/punctuation', label: 'Weak zone', value: 'Punctuation', detail: '12% more errors than letters', color: '#ff5fa2' },
  { href: '/code-practice', label: 'Best mode', value: 'Code Practice', detail: 'Highest rhythm retention', color: '#6fa7ff' },
  { href: '/practice/time-60', label: 'Next goal', value: '80 WPM Sprint', detail: 'Three clean runs remaining', color: '#55f0a3' },
] as const;

const chartSignals = [
  { href: '/practice/punctuation', label: 'Noisy keys isolated' },
  { href: '/practice/words', label: 'Rhythm stable' },
  { href: '/practice/time-60', label: 'Sprint ready' },
] as const;

function useCounter(target: number, inView: boolean, duration = 1800) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const startTime = performance.now();
    const step = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, inView, duration]);

  return count;
}

function MetricStat({ metric, inView }: { metric: (typeof metricItems)[number]; inView: boolean }) {
  const count = useCounter(metric.value, inView);
  const Icon = metric.icon;

  return (
    <Link
      href={metric.href}
      className="group relative flex flex-col justify-between px-4 py-6 hover:![transform:none] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70 sm:px-6"
    >
      <div
        className="pointer-events-none absolute inset-x-4 top-0 h-px opacity-0 transition-opacity duration-300 group-hover:opacity-80"
        style={{ background: `linear-gradient(90deg, transparent, ${metric.color}, transparent)` }}
      />
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">{metric.label}</span>
        <Icon className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" style={{ color: metric.color }} />
      </div>
      <div className="mt-4 text-[clamp(2.25rem,4.2vw,3.6rem)] font-black leading-none tabular-nums text-white">
        <span style={{ color: metric.color }}>{count}</span>
        {metric.suffix}
      </div>
      <p className="mt-2 text-xs font-semibold text-slate-400 transition-colors group-hover:text-slate-300">
        {metric.detail}
      </p>
    </Link>
  );
}

export default function AnalyticsShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [chartView, setChartView] = useState<'both' | 'wpm' | 'accuracy'>('both');

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 72%',
        once: true,
        onEnter: () => setInView(true),
      });
    }, sectionRef.current);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} data-motion-skip className="relative py-14 sm:py-18 lg:py-22">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[#02050b]" />

      <div className="section-shell">
        <motion.div
          className="analytics-heading mb-10 flex flex-col justify-between gap-6 lg:mb-12 lg:flex-row lg:items-end"
          initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#55f0a3]/30 bg-[#071b15]/60 px-3.5 py-1.5 shadow-[0_0_24px_rgba(85,240,163,0.12)]">
              <LineChart className="h-3.5 w-3.5 text-[#55f0a3]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#bcfbd6]">Analytics</span>
            </div>
            <h2 className="text-[clamp(1.9rem,3.6vw,3.15rem)] font-black leading-[1.08] tracking-tight text-white">
              Read the{' '}
              <span className="bg-gradient-to-r from-[#55f0a3] via-[#2dd4bf] to-[#4f8dfd] bg-clip-text text-transparent">
                signals,
              </span>{' '}
              fix the drift.
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[#9fb1c8] lg:text-right">
            Pace, precision, consistency, and weak zones unified into a single open telemetry strip.
          </p>
        </motion.div>

        {/* Borderless 4-column telemetry row */}
        <div className="grid grid-cols-2 divide-x divide-y divide-white/[0.06] border-y border-white/[0.07] sm:divide-y-0 lg:grid-cols-4">
          {metricItems.map((metric) => (
            <MetricStat key={metric.label} metric={metric} inView={inView} />
          ))}
        </div>

        {/* Borderless split command chart + coach readout */}
        <motion.div
          className="analytics-chart mt-10 grid items-stretch gap-8 lg:mt-12 lg:grid-cols-[minmax(0,1.4fr)_1px_minmax(0,0.75fr)] lg:gap-10"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-8% 0px' }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Left: Open Chart Canvas */}
          <div className="relative flex flex-col">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_30%_25%,rgba(79,141,253,0.12),transparent_72%)]"
            />

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-lg font-black text-white">Weekly command graph</p>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Speed + precision overview</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-full border border-white/[0.08] bg-white/[0.03] p-0.5">
                  {(['both', 'wpm', 'accuracy'] as const).map((view) => (
                    <button
                      key={view}
                      type="button"
                      onClick={() => setChartView(view)}
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] transition-colors ${
                        chartView === view ? 'bg-white/[0.12] text-white' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {view === 'both' ? 'All' : view === 'wpm' ? 'WPM' : 'Acc'}
                    </button>
                  ))}
                </div>
                <span className="hidden items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.12em] text-[#55f0a3] sm:inline-flex">
                  <TrendingUp className="h-3.5 w-3.5" />
                  7d upward
                </span>
                <Link
                  href="/analytics"
                  className="group inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.12em] text-slate-300 transition-colors hover:text-white"
                >
                  Open analytics
                  <ArrowRight className="h-3.5 w-3.5 text-[#55f0a3] transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>

            <div className="relative h-64 sm:h-72 lg:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                  <defs>
                    <linearGradient id="analytics-wpm-gradient" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#4f8dfd" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#4f8dfd" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="analytics-accuracy-gradient" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#55f0a3" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="#55f0a3" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.035)" />
                  <XAxis dataKey="day" stroke="#4b5563" tickMargin={10} fontSize={12} />
                  <YAxis stroke="#4b5563" tickMargin={8} width={30} domain={[45, 100]} fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(2,4,10,0.95)',
                      border: '1px solid rgba(79,141,253,0.18)',
                      borderRadius: '12px',
                      backdropFilter: 'blur(20px)',
                    }}
                    labelStyle={{ color: '#dfe9ff' }}
                    itemStyle={{ color: '#f3f4f6' }}
                  />
                  {(chartView === 'both' || chartView === 'wpm') && (
                    <Area
                      type="monotone"
                      dataKey="wpm"
                      stroke="#4f8dfd"
                      strokeWidth={2.5}
                      fill="url(#analytics-wpm-gradient)"
                      activeDot={{
                        r: 5,
                        fill: '#4f8dfd',
                        stroke: '#02040a',
                        strokeWidth: 2,
                      }}
                    />
                  )}
                  {(chartView === 'both' || chartView === 'accuracy') && (
                    <Area
                      type="monotone"
                      dataKey="accuracy"
                      stroke="#55f0a3"
                      strokeWidth={2}
                      fill="url(#analytics-accuracy-gradient)"
                      activeDot={{
                        r: 4,
                        fill: '#55f0a3',
                        stroke: '#02040a',
                        strokeWidth: 2,
                      }}
                    />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/[0.06] pt-4 text-xs">
              {chartSignals.map((item, index) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="inline-flex items-center gap-2 text-slate-400 transition-colors hover:text-white"
                >
                  <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#55f0a3]">0{index + 1}</span>
                  <span className="font-semibold">{item.label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Center vertical divider */}
          <div
            aria-hidden="true"
            className="hidden w-px bg-gradient-to-b from-transparent via-white/[0.12] to-transparent lg:block"
          />

          {/* Right: Borderless Coach Readout */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="mb-4">
                <p className="text-lg font-black text-white">Coach readout</p>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Next best move</p>
              </div>

              <div className="divide-y divide-white/[0.06]">
                {insightItems.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="group relative flex items-start justify-between gap-4 py-4 pl-4 transition-colors hover:![transform:none]"
                  >
                    <span
                      className="absolute left-0 top-4 bottom-4 w-[2px] rounded-full opacity-75 transition-opacity group-hover:opacity-100"
                      style={{ backgroundColor: item.color }}
                    />
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">{item.label}</span>
                      <p className="mt-1 text-base font-black text-white transition-colors group-hover:text-white">{item.value}</p>
                      <p className="mt-0.5 text-sm text-slate-400 transition-colors group-hover:text-slate-300">{item.detail}</p>
                    </div>
                    <ArrowRight
                      className="mt-2 h-4 w-4 shrink-0 opacity-40 transition-all group-hover:translate-x-1 group-hover:opacity-100"
                      style={{ color: item.color }}
                    />
                  </Link>
                ))}
              </div>
            </div>

            <Link
              href="/practice/punctuation"
              className="group mt-6 block border-t border-[#55f0a3]/25 pt-4 transition-colors hover:![transform:none]"
            >
              <div className="flex items-center justify-between gap-3 text-[11px] font-black uppercase tracking-[0.18em] text-[#55f0a3]">
                <span className="inline-flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Precision plan
                </span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-400 transition-colors group-hover:text-slate-200">
                Run two punctuation drills, then one speed sprint. Keep errors under three before raising pace.
              </p>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
