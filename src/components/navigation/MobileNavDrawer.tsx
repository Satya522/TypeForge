"use client";

import { Session } from 'next-auth';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  ChevronDown,
  Clock,
  Gamepad2,
  Keyboard,
  LayoutDashboard,
  LogIn,
  LogOut,
  Map as MapIcon,
  Sparkles,
  Trophy,
  User,
  Wrench,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';
import BrandLogo from '@/components/BrandLogo';
import { cn } from '@/lib/utils';
import {
  browseColumns,
  isNavPathActive,
  primaryNavLinks,
  upcomingBrowseLinks,
  userNavLinks,
} from './nav-data';

type MobileNavDrawerProps = {
  onClose: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  open: boolean;
  pathname: string;
  session: Session | null;
};

const primaryIconMap: Record<string, LucideIcon> = {
  Analytics: BarChart3,
  Games: Gamepad2,
  Learn: BookOpen,
  Practice: Keyboard,
  Roadmap: MapIcon,
};

const browseIconMap: Record<string, { icon: LucideIcon; accent: string }> = {
  learn: { icon: BookOpen, accent: '#4f8dfd' },
  train: { icon: Keyboard, accent: '#00d4b8' },
  compete: { icon: Trophy, accent: '#ffcf4a' },
  tools: { icon: Wrench, accent: '#a78bfa' },
  upcoming: { icon: Clock, accent: '#f59e0b' },
};

const mobileLearnColumn = browseColumns.find((column) => column.id === 'learn');
const mobileCompeteColumn = browseColumns.find((column) => column.id === 'compete');
const mobileToolsColumn = browseColumns.find((column) => column.id === 'tools');

const mobileBrowseColumns = [
  ...(mobileLearnColumn ? [mobileLearnColumn] : []),
  {
    id: 'train',
    title: 'Train & Practice',
    links: [
      { href: '/custom-practice', label: 'Custom Practice' },
      { href: '/code-practice', label: 'Code Practice' },
      { href: '/ai-practice', label: 'AI Practice' },
      { href: '/dictation', label: 'Dictation' },
      { href: '/race', label: 'Live Race' },
    ],
  },
  ...(mobileCompeteColumn ? [mobileCompeteColumn] : []),
  ...(mobileToolsColumn ? [mobileToolsColumn] : []),
  {
    id: 'upcoming',
    title: 'Upcoming & Labs',
    links: upcomingBrowseLinks,
  },
];

export default function MobileNavDrawer({
  onClose,
  onSignIn,
  onSignOut,
  open,
  pathname,
  session,
}: MobileNavDrawerProps) {
  const [expandedSection, setExpandedSection] = useState<string | null>('train');

  const toggleSection = (sectionId: string) => {
    setExpandedSection((current) => (current === sectionId ? null : sectionId));
  };

  const quickPracticeActive = isNavPathActive(pathname, '/code-practice');
  const challengesActive = isNavPathActive(pathname, '/achievements');

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Dark Backdrop */}
          <motion.button
            type="button"
            aria-label="Close mobile navigation"
            className="fixed inset-0 z-40 bg-[#02050b]/75 backdrop-blur-md lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Obsidian Drawer Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
            className="fixed inset-y-0 right-0 z-50 w-full overflow-hidden border-l border-white/[0.08] bg-[#040812] text-slate-100 shadow-[-24px_0_64px_rgba(0,0,0,0.65)] sm:max-w-[26rem] lg:hidden"
          >
            <div className="relative flex h-full flex-col">
              {/* Top Ambient Glow */}
              <div className="pointer-events-none absolute -top-24 right-0 h-56 w-56 rounded-full bg-[#4f8dfd]/15 blur-3xl" />

              {/* Header */}
              <div className="relative z-10 flex items-center justify-between border-b border-white/[0.08] px-4 py-3.5 sm:px-5">
                <BrandLogo
                  size="sm"
                  showTagline={false}
                  markClassName="border-white/10 bg-[#0a1222]"
                  wordmarkClassName="text-white"
                />
                <button
                  type="button"
                  aria-label="Close navigation"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.04] text-slate-400 transition-colors hover:border-[#4f8dfd]/40 hover:bg-white/[0.08] hover:text-white"
                  onClick={onClose}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Scrollable Content */}
              <div
                data-lenis-prevent=""
                data-lenis-prevent-wheel=""
                data-native-scroll=""
                className="relative z-10 min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain px-4 py-4 sm:px-5"
                style={{ WebkitOverflowScrolling: 'touch', scrollbarGutter: 'stable' }}
              >
                {/* Primary Links */}
                <section>
                  <p className="px-1 font-code text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                    Primary
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {primaryNavLinks.map((link) => {
                      const Icon = primaryIconMap[link.label] ?? Sparkles;
                      const active = isNavPathActive(pathname, link.href);

                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={onClose}
                          className={cn(
                            'group relative flex min-h-[70px] flex-col items-center justify-center gap-2 rounded-xl border px-2 py-2 text-center text-xs font-medium transition-colors duration-200',
                            active
                              ? 'border-[#4f8dfd]/50 bg-[#4f8dfd]/15 text-white shadow-[0_0_24px_rgba(79,141,253,0.16)]'
                              : 'border-white/[0.08] bg-white/[0.03] text-slate-300 hover:border-white/[0.16] hover:bg-white/[0.06] hover:text-white'
                          )}
                        >
                          <span
                            className={cn(
                              'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors',
                              active
                                ? 'border-[#4f8dfd]/40 bg-[#4f8dfd]/20 text-[#8ab4ff]'
                                : 'border-white/[0.08] bg-[#080f1f] text-slate-400 group-hover:text-white'
                            )}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="max-w-full truncate leading-none">{link.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </section>

                {/* Quick Actions */}
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link
                    href="/code-practice"
                    onClick={onClose}
                    className={cn(
                      'group flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors',
                      quickPracticeActive
                        ? 'border-[#00d4b8]/50 bg-[#00d4b8]/15 text-white'
                        : 'border-white/[0.08] bg-white/[0.03] text-slate-200 hover:border-[#00d4b8]/35 hover:bg-white/[0.06]'
                    )}
                  >
                    <span
                      className={cn(
                        'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
                        quickPracticeActive
                          ? 'border-[#00d4b8]/40 bg-[#00d4b8]/20 text-[#00d4b8]'
                          : 'border-white/[0.08] bg-[#080f1f] text-[#00d4b8]'
                      )}
                    >
                      <Keyboard className="h-3.5 w-3.5" />
                    </span>
                    <span className="truncate">Code Drills</span>
                  </Link>

                  <Link
                    href="/achievements?view=challenges"
                    onClick={onClose}
                    className={cn(
                      'group flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors',
                      challengesActive
                        ? 'border-[#ffcf4a]/50 bg-[#ffcf4a]/15 text-white'
                        : 'border-white/[0.08] bg-white/[0.03] text-slate-200 hover:border-[#ffcf4a]/35 hover:bg-white/[0.06]'
                    )}
                  >
                    <span
                      className={cn(
                        'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
                        challengesActive
                          ? 'border-[#ffcf4a]/40 bg-[#ffcf4a]/20 text-[#ffcf4a]'
                          : 'border-white/[0.08] bg-[#080f1f] text-[#ffcf4a]'
                      )}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                    </span>
                    <span className="truncate">Challenges</span>
                  </Link>
                </div>

                {/* Expandable Directory Sections */}
                <div className="mt-5 space-y-2">
                  <p className="px-1 font-code text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                    Explore All Modes
                  </p>
                  {mobileBrowseColumns.map((column) => {
                    const openSection = expandedSection === column.id;
                    const meta = browseIconMap[column.id] ?? { icon: Sparkles, accent: '#4f8dfd' };
                    const ColumnIcon = meta.icon;

                    return (
                      <div
                        key={column.id}
                        className={cn(
                          'overflow-hidden rounded-xl border transition-colors',
                          openSection
                            ? 'border-white/[0.14] bg-[#080f1f]'
                            : 'border-white/[0.07] bg-white/[0.02] hover:border-white/[0.12]'
                        )}
                      >
                        <button
                          type="button"
                          aria-controls={`mobile-browse-section-${column.id}`}
                          aria-expanded={openSection}
                          className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left"
                          onClick={() => toggleSection(column.id)}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#050a14]"
                              style={{ color: meta.accent }}
                            >
                              <ColumnIcon className="h-3.5 w-3.5" />
                            </span>
                            <span className="truncate text-sm font-semibold text-slate-100">
                              {column.title}
                            </span>
                          </div>
                          <ChevronDown
                            className={cn(
                              'h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200',
                              openSection && 'rotate-180 text-slate-200'
                            )}
                          />
                        </button>

                        <AnimatePresence initial={false}>
                          {openSection && (
                            <motion.div
                              id={`mobile-browse-section-${column.id}`}
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                              className="overflow-hidden"
                            >
                              <div className="space-y-1 border-t border-white/[0.06] px-2.5 pb-2.5 pt-2">
                                {column.links.map((link) => {
                                  const linkActive = isNavPathActive(pathname, link.href);
                                  return (
                                    <Link
                                      key={link.href}
                                      href={link.href}
                                      onClick={onClose}
                                      className={cn(
                                        'flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors',
                                        linkActive
                                          ? 'bg-[#4f8dfd]/18 text-white'
                                          : 'text-slate-300 hover:bg-white/[0.05] hover:text-white'
                                      )}
                                    >
                                      <span>{link.label}</span>
                                      {'status' in link && link.status === 'coming' && (
                                        <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 font-code text-[9px] font-semibold uppercase tracking-wider text-amber-300">
                                          Coming Soon
                                        </span>
                                      )}
                                      {'status' in link && link.status === 'beta' && (
                                        <span className="rounded-full border border-[#00d4b8]/25 bg-[#00d4b8]/10 px-2 py-0.5 font-code text-[9px] font-semibold uppercase tracking-wider text-[#00d4b8]">
                                          Beta
                                        </span>
                                      )}
                                    </Link>
                                  );
                                })}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Footer Auth Area */}
              <div className="relative z-10 border-t border-white/[0.08] bg-[#03060d] px-4 py-3.5 sm:px-5">
                {session ? (
                  <>
                    <div className="mb-2.5 flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#080f1f] text-[#4f8dfd]">
                        <User className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-white">
                          {session.user?.name || session.user?.email || 'TypeForge user'}
                        </span>
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {userNavLinks.map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={onClose}
                          className={cn(
                            'inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-center text-xs font-semibold transition-colors',
                            isNavPathActive(pathname, link.href)
                              ? 'border-[#4f8dfd]/50 bg-[#4f8dfd]/18 text-white'
                              : 'border-white/[0.08] bg-white/[0.03] text-slate-300 hover:bg-white/[0.07] hover:text-white'
                          )}
                        >
                          {link.href === '/dashboard' ? (
                            <LayoutDashboard className="h-3.5 w-3.5" />
                          ) : (
                            <User className="h-3.5 w-3.5" />
                          )}
                          {link.label}
                        </Link>
                      ))}
                      <button
                        type="button"
                        onClick={onSignOut}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-2.5 py-2.5 text-xs font-semibold text-slate-300 transition-colors hover:border-red-500/35 hover:bg-red-500/10 hover:text-red-300"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Logout
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={onSignIn}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:border-white/[0.2] hover:bg-white/[0.08] hover:text-white"
                    >
                      <LogIn className="h-4 w-4" />
                      Log in
                    </button>
                    <Link href="/register" onClick={onClose}>
                      <span className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#4f8dfd] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_6px_24px_rgba(79,141,253,0.28)] transition-colors hover:bg-[#3b7ef6]">
                        Start typing
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
