'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Footer from '@/components/Footer';

export interface LegalSection {
  id?: string;
  title: string;
  content: React.ReactNode;
}

export interface LegalSummaryItem {
  label: string;
  value: string;
  note: string;
}

interface LegalLayoutProps {
  docSlug: 'privacy' | 'terms' | 'cookies';
  title: string;
  subtitle: string;
  lastUpdated: string;
  summary: LegalSummaryItem[];
  metadata?: { label: string; value: string }[];
  sections: LegalSection[];
}

const LEGAL_DOCS: { slug: 'privacy' | 'terms' | 'cookies'; href: string; label: string; short: string }[] = [
  { slug: 'privacy', href: '/privacy', label: 'Privacy Policy', short: 'Privacy' },
  { slug: 'terms', href: '/terms', label: 'Terms of Service', short: 'Terms' },
  { slug: 'cookies', href: '/cookies', label: 'Cookie Policy', short: 'Cookies' },
];

function stripNumberPrefix(title: string) {
  return title.replace(/^\d+\.\s*/, '');
}

function toAnchorId(title: string, idx: number, explicitId?: string) {
  if (explicitId) return explicitId;
  const clean = stripNumberPrefix(title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return clean || `section-${idx + 1}`;
}

export default function LegalLayout({
  docSlug,
  title,
  subtitle,
  lastUpdated,
  summary,
  metadata = [],
  sections,
}: LegalLayoutProps) {
  const normalizedSections = useMemo(
    () =>
      sections.map((sec, idx) => ({
        ...sec,
        indexLabel: String(idx + 1).padStart(2, '0'),
        cleanTitle: stripNumberPrefix(sec.title),
        anchorId: toAnchorId(sec.title, idx, sec.id),
      })),
    [sections]
  );

  const [activeId, setActiveId] = useState<string>(normalizedSections[0]?.anchorId ?? '');

  useEffect(() => {
    setActiveId(normalizedSections[0]?.anchorId ?? '');

    const elements = normalizedSections
      .map((s) => document.getElementById(s.anchorId))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0 && visible[0].target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-18% 0px -65% 0px', threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [normalizedSections]);

  const currentDocIndex = LEGAL_DOCS.findIndex((d) => d.slug === docSlug);
  const nextDoc = LEGAL_DOCS[(currentDocIndex + 1) % LEGAL_DOCS.length];

  return (
    <div
      className="flex min-h-screen flex-col overflow-x-clip text-slate-200 selection:bg-[#4f8dfd]/30 selection:text-white"
      style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
    >
      <main className="mx-auto w-full max-w-6xl flex-grow px-4 pb-16 pt-20 sm:px-6 sm:pt-24 lg:px-8">
        {/* Compact Editorial Header */}
        <header className="border-b border-white/[0.08] pb-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <div
                className="mb-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] uppercase tracking-[0.14em] text-slate-400"
                style={{ fontFamily: 'var(--font-code), "JetBrains Mono", monospace' }}
              >
                <span className="inline-flex items-center gap-1.5 text-[#00d4b8]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00d4b8] shadow-[0_0_8px_#00d4b8]" />
                  typeforge://legal/{docSlug}
                </span>
                <span className="text-slate-600">/</span>
                <span>Updated {lastUpdated}</span>
                <span className="text-slate-600">/</span>
                <span>{String(normalizedSections.length).padStart(2, '0')} Sections</span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
                {title}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
                {subtitle}
              </p>
            </div>

            {/* Integrated Legal Doc Switcher */}
            <nav
              aria-label="Legal documents"
              className="inline-flex w-fit max-w-full flex-wrap items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.02] p-1"
            >
              {LEGAL_DOCS.map((doc) => {
                const isActive = doc.slug === docSlug;
                return (
                  <Link
                    key={doc.slug}
                    href={doc.href}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors sm:text-[13px] ${
                      isActive
                        ? 'bg-white/[0.09] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                        : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                    }`}
                  >
                    {doc.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </header>

        {/* Executive Summary Strip — visible right above the fold */}
        {summary.length > 0 && (
          <section
            aria-label="Summary at a glance"
            className="grid grid-cols-1 divide-y divide-white/[0.07] border-b border-white/[0.08] sm:grid-cols-3 sm:divide-x sm:divide-y-0"
          >
            {summary.map((item, idx) => (
              <div
                key={idx}
                className="py-4 sm:px-5 sm:first:pl-0 sm:last:pr-0"
              >
                <div
                  className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500"
                  style={{ fontFamily: 'var(--font-code), "JetBrains Mono", monospace' }}
                >
                  {item.label}
                </div>
                <div className="mt-1 text-sm font-semibold text-white sm:text-[15px]">
                  {item.value}
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                  {item.note}
                </p>
              </div>
            ))}
          </section>
        )}

        {/* Mobile Section Jumper */}
        <nav
          aria-label="Jump to section"
          className="mt-4 flex gap-1.5 overflow-x-auto pb-2 lg:hidden"
        >
          {normalizedSections.map((sec) => {
            const isActive = activeId === sec.anchorId;
            return (
              <a
                key={sec.anchorId}
                href={`#${sec.anchorId}`}
                className={`shrink-0 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  isActive
                    ? 'border-[#00d4b8]/40 bg-[#00d4b8]/10 text-[#00d4b8]'
                    : 'border-white/[0.08] bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-slate-200'
                }`}
              >
                <span
                  className="mr-1.5 text-[10px] opacity-70"
                  style={{ fontFamily: 'var(--font-code), "JetBrains Mono", monospace' }}
                >
                  {sec.indexLabel}
                </span>
                {sec.cleanTitle}
              </a>
            );
          })}
        </nav>

        {/* Two-Column Editorial Reading Layout */}
        <div className="mt-6 flex flex-col gap-10 lg:mt-8 lg:flex-row lg:gap-14">
          {/* Sticky Table of Contents Rail */}
          <aside className="hidden lg:block lg:w-60 lg:shrink-0">
            <div className="sticky top-24 space-y-6">
              <div>
                <div
                  className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500"
                  style={{ fontFamily: 'var(--font-code), "JetBrains Mono", monospace' }}
                >
                  On This Page
                </div>
                <nav aria-label="Table of contents" className="space-y-0.5 border-l border-white/[0.08]">
                  {normalizedSections.map((sec) => {
                    const isActive = activeId === sec.anchorId;
                    return (
                      <a
                        key={sec.anchorId}
                        href={`#${sec.anchorId}`}
                        className={`-ml-px flex items-baseline gap-2.5 border-l-2 py-1.5 pl-3.5 text-[13px] transition-colors ${
                          isActive
                            ? 'border-[#00d4b8] font-semibold text-white'
                            : 'border-transparent text-slate-400 hover:border-white/20 hover:text-slate-200'
                        }`}
                      >
                        <span
                          className={`text-[11px] ${isActive ? 'text-[#00d4b8]' : 'text-slate-600'}`}
                          style={{ fontFamily: 'var(--font-code), "JetBrains Mono", monospace' }}
                        >
                          {sec.indexLabel}
                        </span>
                        <span className="truncate">{sec.cleanTitle}</span>
                      </a>
                    );
                  })}
                </nav>
              </div>

              {metadata.length > 0 && (
                <div className="border-t border-white/[0.08] pt-4">
                  <div
                    className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500"
                    style={{ fontFamily: 'var(--font-code), "JetBrains Mono", monospace' }}
                  >
                    Spec
                  </div>
                  <dl className="space-y-2 text-xs">
                    {metadata.map((m, idx) => (
                      <div key={idx} className="flex items-baseline justify-between gap-2">
                        <dt className="text-slate-500">{m.label}</dt>
                        <dd className="text-right font-medium text-slate-300">{m.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              <div className="border-t border-white/[0.08] pt-4 text-xs text-slate-500">
                Questions about this policy?{' '}
                <a
                  href="mailto:support@typeforge.com"
                  className="mt-1 block font-medium text-[#6fa7ff] hover:text-[#9fc5ff]"
                >
                  support@typeforge.com
                </a>
              </div>
            </div>
          </aside>

          {/* Main Policy Clauses */}
          <div className="min-w-0 flex-1 max-w-3xl">
            <div className="divide-y divide-white/[0.07]">
              {normalizedSections.map((sec) => (
                <section
                  key={sec.anchorId}
                  id={sec.anchorId}
                  className="scroll-mt-24 py-6 first:pt-0"
                >
                  <div className="mb-3 flex items-baseline gap-3">
                    <span
                      className="text-xs font-semibold text-[#00d4b8]"
                      style={{ fontFamily: 'var(--font-code), "JetBrains Mono", monospace' }}
                    >
                      {sec.indexLabel}
                    </span>
                    <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
                      {sec.cleanTitle}
                    </h2>
                  </div>

                  <div className="space-y-3 pl-0 text-[15px] leading-relaxed text-slate-400 sm:pl-7 [&_a]:font-medium [&_a]:text-[#6fa7ff] [&_a]:underline [&_a]:decoration-[#6fa7ff]/30 hover:[&_a]:text-[#9fc5ff] [&_strong]:font-semibold [&_strong]:text-slate-100">
                    {sec.content}
                  </div>
                </section>
              ))}
            </div>

            {/* Bottom Legal Navigation & Contact */}
            <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center">
              <div className="text-xs text-slate-400">
                Need clarification or a formal request? Email{' '}
                <a
                  href="mailto:support@typeforge.com"
                  className="font-semibold text-[#6fa7ff] underline decoration-[#6fa7ff]/30 hover:text-[#9fc5ff]"
                >
                  support@typeforge.com
                </a>
              </div>
              {nextDoc && (
                <Link
                  href={nextDoc.href}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/[0.1] bg-white/[0.03] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-[#4f8dfd]/50 hover:bg-white/[0.06] hover:text-white"
                >
                  <span className="text-slate-400">Next doc:</span>
                  <span>{nextDoc.label} &rarr;</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
