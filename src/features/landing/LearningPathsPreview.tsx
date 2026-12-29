"use client";

import { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, BookOpen, Gauge, Keyboard, Sparkles } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const learningPaths = [
  {
    href: '/learn/beginner',
    title: 'Beginner',
    description: 'Start with posture, rhythm, and clean key reach before pushing speed.',
    lessons: '18 lessons',
    hint: 'Foundation track',
    stage: '01',
    signal: 'Clean baseline',
    route: 'Posture · Rhythm · Reach',
    progress: 35,
    icon: BookOpen,
    color: '#4f8dfd',
  },
  {
    href: '/practice/home-row',
    title: 'Home Row',
    description: 'Dial in finger placement and muscle memory with focused core drills.',
    lessons: '12 drills',
    hint: 'Best first milestone',
    stage: '02',
    signal: 'Finger map',
    route: 'Home keys · Accuracy · Recall',
    progress: 52,
    icon: Keyboard,
    color: '#6fa7ff',
  },
  {
    href: '/practice/time-60',
    title: 'Speed Building',
    description: 'Increase WPM while keeping rhythm, control, and accuracy in balance.',
    lessons: '14 sessions',
    hint: 'Goal: 70+ WPM',
    stage: '03',
    signal: 'Tempo control',
    route: 'Pace · Burst · Recovery',
    progress: 64,
    icon: Gauge,
    color: '#7b61ff',
  },
  {
    href: '/practice/punctuation',
    title: 'Advanced',
    description: 'Take on dense passages, complex drills, and high-precision reps.',
    lessons: '16 lessons',
    hint: 'High-accuracy track',
    stage: '04',
    signal: 'Precision reps',
    route: 'Dense text · Symbols · Flow',
    progress: 82,
    icon: Sparkles,
    color: '#dfe9ff',
  },
] as const;

function AnimatedProgress({ value, color, inView }: { value: number; color: string; inView: boolean }) {
  return (
    <div className="relative mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
      <motion.div
        className="absolute inset-y-0 left-0 rounded-full"
        style={{ background: `linear-gradient(90deg, ${color}88, ${color})` }}
        initial={{ width: '0%' }}
        animate={inView ? { width: `${value}%` } : { width: '0%' }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
      />
      <motion.div
        className="absolute inset-y-0 left-0 rounded-full blur-sm"
        style={{ background: color }}
        initial={{ width: '0%', opacity: 0 }}
        animate={inView ? { width: `${value}%`, opacity: 0.45 } : { width: '0%', opacity: 0 }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
      />
    </div>
  );
}

export default function LearningPathsPreview() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 72%',
        once: true,
        onEnter: () => setInView(true),
      });
      gsap.fromTo(
        '.lp-track',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.lp-track', start: 'top 86%', once: true },
        },
      );
    }, sectionRef.current);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} data-motion-skip className="relative py-14 sm:py-18 lg:py-22">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[#02050b]" />

      <div className="section-shell">
        {/* Split Editorial Header */}
        <motion.div
          className="lp-heading mb-10 flex flex-col justify-between gap-6 lg:mb-12 lg:flex-row lg:items-end"
          initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#6fa7ff]/30 bg-[#08142a]/60 px-3.5 py-1.5 shadow-[0_0_24px_rgba(79,141,253,0.12)]">
              <BookOpen className="h-3.5 w-3.5 text-[#6fa7ff]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b7d5ff]">Learning Paths</span>
            </div>
            <h2 className="text-[clamp(1.9rem,3.6vw,3.15rem)] font-black leading-[1.08] tracking-tight text-white">
              No sloppy typing.{' '}
              <span className="bg-gradient-to-r from-[#6fa7ff] via-[#38bdf8] to-[#2dd4bf] bg-clip-text text-transparent">
                Pick your route
              </span>{' '}
              and move cleaner.
            </h2>
          </div>

          <div className="flex max-w-md flex-col items-start gap-4 lg:items-end lg:text-right">
            <p className="text-sm leading-relaxed text-[#98a7c7]">
              Fundamentals first. Precision locked. Speed follows naturally when your hands stop guessing.
            </p>
            <Link
              href="/learn"
              className="group inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#cbd5e1] transition-all hover:border-[#6fa7ff]/40 hover:bg-[#6fa7ff]/10 hover:text-white"
            >
              View all paths
              <ArrowRight className="h-3.5 w-3.5 text-[#6fa7ff] transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </motion.div>

        {/* Borderless 2x2 hairline matrix */}
        <div className="relative grid border-y border-white/[0.07] lg:grid-cols-2">
          {/* Center cross hairlines on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-6 left-1/2 hidden w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-white/[0.1] to-transparent lg:block"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 hidden h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-white/[0.08] to-transparent lg:block"
          />

          {learningPaths.map((path, index) => {
            const Icon = path.icon;
            const isActive = activeIndex === index;

            return (
              <motion.div
                key={path.title}
                className="lp-track relative border-b border-white/[0.06] last:border-b-0 lg:border-b-0"
                style={{ opacity: 0 }}
                onMouseEnter={() => setActiveIndex(index)}
              >
                <Link
                  href={path.href}
                  className="group relative flex h-full flex-col px-2 py-7 hover:![transform:none] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70 sm:px-6 sm:py-8 lg:px-8 lg:py-9"
                >
                  {/* Soft ambient radial wash fading seamlessly into #02050b */}
                  <div
                    className="pointer-events-none absolute inset-0 -z-10 transition-opacity duration-500"
                    style={{
                      opacity: isActive ? 1 : 0,
                      background: `radial-gradient(ellipse 68% 60% at 18% 20%, ${path.color}16, transparent 74%)`,
                    }}
                  />

                  {/* Subtle top hairline accent */}
                  <div
                    className="pointer-events-none absolute left-6 right-6 top-0 h-px transition-opacity duration-300"
                    style={{
                      opacity: isActive ? 0.7 : 0,
                      background: `linear-gradient(90deg, transparent, ${path.color}, transparent)`,
                    }}
                  />

                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <Icon className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" style={{ color: path.color }} />
                      <span className="text-[11px] font-black uppercase tracking-[0.24em] text-white/45">
                        Track {path.stage}
                      </span>
                      <span className="text-white/20">·</span>
                      <span className="text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: path.color }}>
                        {path.signal}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
                      {path.lessons}
                    </span>
                  </div>

                  <div className="mt-5">
                    <h3 className="text-2xl font-black tracking-normal text-white sm:text-[1.75rem]">
                      {path.title}
                    </h3>
                    <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-slate-400 transition-colors duration-300 group-hover:text-slate-300 sm:text-[15px]">
                      {path.description}
                    </p>
                    <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                      {path.route}
                    </p>
                  </div>

                  <div className="mt-auto pt-6">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.15em]">
                      <span className="font-bold text-slate-400">{path.hint}</span>
                      <div className="flex items-center gap-4">
                        <span className="font-black tabular-nums" style={{ color: path.color }}>
                          {path.progress}%
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-black text-slate-300 transition-colors group-hover:text-white">
                          Open path
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" style={{ color: path.color }} />
                        </span>
                      </div>
                    </div>
                    <AnimatedProgress value={path.progress} color={path.color} inView={inView} />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
