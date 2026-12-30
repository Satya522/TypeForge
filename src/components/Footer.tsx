"use client";

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Link from 'next/link';
import { GithubLogo, PaperPlaneTilt, CaretRight, Globe, ShieldCheck, Cpu } from '@phosphor-icons/react';
import BrandLogo from '@/components/BrandLogo';

gsap.registerPlugin(ScrollTrigger);

/* ── Footer nav data ── */
const footerColumns: { title: string; icon: React.ElementType; links: { href: string; label: string }[] }[] = [
  {
    title: 'Product',
    icon: Cpu,
    links: [
      { href: '/learn', label: 'Learning Paths' },
      { href: '/practice', label: 'Practice Modes' },
      { href: '/code-practice', label: 'Code Practice' },
      { href: '/ai-practice', label: 'AI Practice' },
    ],
  },
  {
    title: 'Explore',
    icon: Globe,
    links: [
      { href: '/games', label: 'Games' },
      { href: '/story-mode', label: 'Story Mode' },
      { href: '/leaderboard', label: 'Leaderboard' },
      { href: '/tournaments', label: 'Tournaments' },
    ],
  },
  {
    title: 'Resources',
    icon: PaperPlaneTilt,
    links: [
      { href: '/code-editor', label: 'Editor' },
      { href: '/extension', label: 'Extension' },
      { href: '/languages', label: 'Languages' },
      { href: '/posture', label: 'Posture' },
    ],
  },
  {
    title: 'Legal',
    icon: ShieldCheck,
    links: [
      { href: '/privacy', label: 'Privacy Policy' },
      { href: '/terms', label: 'Terms of Service' },
      { href: '/cookies', label: 'Cookie Policy' },
    ],
  },
];

const socialLinks = [
  { icon: GithubLogo, href: 'https://github.com/Satya522/TypeForge', label: 'GitHub' },
];

/* ── Main Footer ── */
export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!footerRef.current) return;
    const scope = footerRef.current;

    const ctx = gsap.context(() => {
      gsap.from('.footer-brand', {
        y: 18,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: scope, start: 'top 96%', once: true },
      });

      gsap.from('.footer-col', {
        y: 16,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: scope, start: 'top 96%', once: true },
      });
    }, scope);

    return () => ctx.revert();
  }, []);

  return (
    <footer
      ref={footerRef}
      style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
      className="relative mt-auto overflow-hidden border-t border-white/[0.06] bg-[#02050b]"
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#02050b] to-transparent" />
      </div>

      <div className="section-shell relative z-10 pb-6 pt-12 sm:pt-14 lg:pt-16">
        {/* ── Main grid: brand | 4 columns (2-col on mobile, 4-col on tablet, 5-col on desktop) ── */}
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:grid-cols-[1.5fr_repeat(4,1fr)] lg:gap-8 xl:gap-14">
          {/* Brand Column */}
          <div className="footer-brand col-span-2 flex flex-col gap-5 sm:col-span-4 lg:col-span-1">
            <BrandLogo size="sm" showTagline href="/" />
            <p className="max-w-[260px] text-sm font-medium leading-relaxed text-gray-400">
              Zero latency. Absolute precision. The ultimate typing environment for elite developers.
            </p>
            <div className="flex items-center gap-3">
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <motion.a
                  key={label}
                  href={href}
                  aria-label={label}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.94 }}
                  className="group flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] transition-colors duration-200 hover:border-[#4f8dfd]/35 hover:bg-[#4f8dfd]/[0.08]"
                >
                  <Icon
                    weight="bold"
                    className="h-4 w-4 text-gray-400 transition-colors duration-200 group-hover:text-[#4f8dfd]"
                  />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Nav Columns */}
          {footerColumns.map((col) => {
            const ColIcon = col.icon;
            return (
              <div key={col.title} className="footer-col min-w-0">
                <div className="mb-4 flex items-center gap-2">
                  <ColIcon weight="duotone" className="h-3.5 w-3.5 shrink-0 text-[#4f8dfd]/80" />
                  <h4 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#4f8dfd]/85">
                    {col.title}
                  </h4>
                </div>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="group inline-flex items-center gap-1.5 text-sm text-gray-400 transition-colors duration-200 hover:text-[#4f8dfd]"
                      >
                        <CaretRight
                          weight="bold"
                          className="h-3 w-3 -translate-x-1 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
                        />
                        <span>{link.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* ── Divider ── */}
        <div className="mt-10 mb-4 h-px w-full bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

        {/* ── Bottom bar ── */}
        <div className="footer-bottom flex flex-wrap items-center justify-between gap-2 pb-2">
          <p className="text-xs font-medium tracking-wide text-gray-500">
            Built for speed, accuracy, and muscle memory.
          </p>
          <p className="text-xs font-medium tracking-wide text-gray-500">
            © {new Date().getFullYear()} TypeForge
          </p>
        </div>
      </div>
    </footer>
  );
}
