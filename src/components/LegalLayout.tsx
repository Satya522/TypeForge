'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, FileText, Cookie, Info } from '@phosphor-icons/react';
import Footer from '@/components/Footer';

interface Section {
  title: string;
  content: React.ReactNode;
}

interface LegalLayoutProps {
  title: string;
  subtitle: string;
  lastUpdated: string;
  icon: 'privacy' | 'terms' | 'cookies';
  sections: Section[];
}

export default function LegalLayout({ title, subtitle, lastUpdated, icon, sections }: LegalLayoutProps) {
  const IconComponent =
    icon === 'privacy' ? ShieldCheck :
    icon === 'terms' ? FileText :
    icon === 'cookies' ? Cookie : Info;

  return (
    <div
      className="flex min-h-screen flex-col overflow-x-hidden bg-[#02050b] pt-24 text-slate-200 selection:bg-[#4f8dfd]/30 selection:text-white"
      style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
    >
      {/* Background ambient lighting matched to TypeForge obsidian palette */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute left-[18%] top-[-10%] h-[460px] w-[460px] rounded-full bg-[#4f8dfd]/[0.06] blur-[110px]" />
        <div className="absolute bottom-[10%] right-[10%] h-[520px] w-[520px] rounded-full bg-[#00d4b8]/[0.045] blur-[120px]" />
      </div>

      <main className="relative z-10 flex flex-grow justify-center px-6 py-14 lg:px-8">
        <div className="w-full max-w-4xl">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="mb-14 text-center"
          >
            <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-[#4f8dfd]/25 bg-[#08142a]/80 text-[#6fa7ff] shadow-[0_0_30px_rgba(79,141,253,0.16)]">
              <IconComponent weight="duotone" className="h-8 w-8" />
            </div>
            <h1 className="mb-4 text-4xl font-black tracking-tight text-white md:text-5xl">
              {title}
            </h1>
            <p className="mx-auto mb-6 max-w-2xl text-base text-slate-400 sm:text-lg">
              {subtitle}
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-1.5">
              <span className="h-2 w-2 rounded-full bg-[#00d4b8] shadow-[0_0_10px_#00d4b8]" />
              <span
                className="text-xs font-bold uppercase tracking-widest text-slate-400"
                style={{ fontFamily: 'var(--font-code), "JetBrains Mono", monospace' }}
              >
                Last Updated: {lastUpdated}
              </span>
            </div>
          </motion.div>

          {/* Sections */}
          <div className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
            {sections.map((section, idx) => (
              <div key={idx} className="py-8 md:py-10">
                <div className="relative mb-4 flex items-center gap-3">
                  <span
                    className="h-5 w-[2px] rounded-full bg-gradient-to-b from-[#4f8dfd] to-[#00d4b8]"
                    aria-hidden="true"
                  />
                  <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                    {section.title}
                  </h2>
                </div>
                <div className="prose prose-invert max-w-none space-y-3 pl-4 text-base font-medium leading-relaxed text-slate-400 prose-p:text-slate-400 prose-strong:text-white prose-a:text-[#6fa7ff]">
                  {section.content}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <p className="text-sm text-slate-500">
              Have questions? Reach out at{' '}
              <a
                href="mailto:support@typeforge.com"
                className="font-semibold text-[#6fa7ff] underline decoration-[#6fa7ff]/30 transition-colors hover:text-[#9fc5ff]"
              >
                support@typeforge.com
              </a>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
