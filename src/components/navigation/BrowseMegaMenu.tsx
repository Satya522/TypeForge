'use client'

import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Ref, useCallback, useMemo, useState } from 'react'
import BrowseColumn from './BrowseColumn'
import {
  browseAllSectionsLink,
  browseColumns,
  isNavPathActive,
  NavItem,
  upcomingBrowseLinks,
} from './nav-data'
import { cn } from '@/lib/utils'

type BrowseMegaMenuProps = {
  firstItemRef: Ref<HTMLAnchorElement>
  onClose: () => void
  onHoverEnd: () => void
  onHoverStart: () => void
  open: boolean
  pathname: string
}

const containerVariants = {
  hidden: { opacity: 0, y: 6, scale: 0.99 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.16,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: {
    opacity: 0,
    y: 4,
    scale: 0.99,
    transition: { duration: 0.12, ease: [0.22, 1, 0.36, 1] },
  },
}

const KEYCAP_SHADOW =
  '0 2px 4px -1px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -2px 0 rgba(0,0,0,0.6)'

export default function BrowseMegaMenu({
  firstItemRef,
  onClose,
  onHoverEnd,
  onHoverStart,
  open,
  pathname,
}: BrowseMegaMenuProps) {
  const defaultPreview = useMemo(() => {
    for (const col of browseColumns) {
      const matched = col.links.find((item) => isNavPathActive(pathname, item.href))
      if (matched) return { item: matched, accent: col.accent, group: col.title }
    }
    const upcomingMatch = upcomingBrowseLinks.find((item) => isNavPathActive(pathname, item.href))
    if (upcomingMatch) {
      return { item: upcomingMatch, accent: '#ffcf4a', group: 'Upcoming' }
    }
    const codePractice = browseColumns[1]?.links[1] ?? browseColumns[0].links[0]
    return { item: codePractice, accent: '#00d4b8', group: 'Practice' }
  }, [pathname])

  const [hoveredState, setHoveredState] = useState<{
    item: NavItem
    accent: string
    group: string
  } | null>(null)

  const handleColumnHover = useMemo(
    () =>
      browseColumns.map((col) => (item: NavItem) => {
        setHoveredState((prev) =>
          prev?.item.href === item.href
            ? prev
            : { item, accent: col.accent, group: col.title }
        )
      }),
    []
  )

  const handleUpcomingHover = useCallback((item: NavItem) => {
    setHoveredState((prev) =>
      prev?.item.href === item.href
        ? prev
        : { item, accent: '#ffcf4a', group: 'Upcoming' }
    )
  }, [])

  const activePreview = hoveredState ?? defaultPreview
  const previewSlug = activePreview.item.href.replace(/^\//, '').replace(/\?view=/, '/')

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="browse-mega-menu"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="absolute inset-x-0 top-full z-[60] mx-auto w-[min(92vw,880px)] pt-2"
          onMouseEnter={onHoverStart}
          onMouseLeave={() => {
            setHoveredState(null)
            onHoverEnd()
          }}
          role="dialog"
          aria-modal="false"
          aria-label="Browse TypeForge sections"
        >
          {/* Compact obsidian canvas matched to TypeForge without GPU-heavy backdrop blur */}
          <div
            className="relative max-h-[calc(100vh-84px)] overflow-y-auto overflow-x-hidden rounded-[20px] border border-white/[0.09] shadow-[0_24px_64px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)]"
            style={{
              backgroundColor: 'rgba(4, 8, 17, 0.985)',
              backgroundImage: [
                'radial-gradient(circle at 18% 0%, rgba(79, 141, 253, 0.13), transparent 38%)',
                'radial-gradient(circle at 84% 8%, rgba(0, 212, 184, 0.10), transparent 36%)',
                'linear-gradient(rgba(255, 255, 255, 0.022) 1px, transparent 1px)',
                'linear-gradient(90deg, rgba(255, 255, 255, 0.022) 1px, transparent 1px)',
              ].join(', '),
              backgroundSize: 'auto, auto, 44px 44px, 44px 44px',
            }}
          >
            <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#00d4b8]/45 to-transparent" />

            {/* Compact typeforge:// top bar */}
            <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] px-4 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2 w-2 rounded-full bg-[#ff5f56]/90" />
                  <span className="h-2 w-2 rounded-full bg-[#ffbd2e]/90" />
                  <span className="h-2 w-2 rounded-full bg-[#27c93f]/90" />
                </div>
                <div
                  className="flex min-w-0 items-center truncate text-[11.5px]"
                  style={{ fontFamily: 'var(--font-code), "JetBrains Mono", monospace' }}
                >
                  <span className="bg-gradient-to-r from-[#00d4b8] via-[#4f8dfd] to-[#7c3aed] bg-clip-text font-semibold text-transparent">
                    typeforge://
                  </span>
                  <span className="truncate text-slate-200">{previewSlug || 'index'}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className="hidden text-[9.5px] uppercase tracking-[0.16em] text-[#6b7f99] sm:inline"
                  style={{ fontFamily: 'var(--font-code), "JetBrains Mono", monospace' }}
                >
                  Command Map
                </span>
                <Link
                  href={browseAllSectionsLink.href}
                  onClick={onClose}
                  className="group inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1 text-[11.5px] font-semibold text-white transition-colors hover:border-[#00d4b8]/40 hover:bg-[#00d4b8]/10 hover:![transform:none]"
                  style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
                >
                  <span>{browseAllSectionsLink.label}</span>
                  <ArrowRight className="h-3 w-3 text-[#00d4b8] transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>

            {/* Compact 2-Zone Body */}
            <div className="relative grid gap-5 p-4 lg:grid-cols-[minmax(0,1.55fr)_1px_minmax(0,0.95fr)] lg:gap-6">
              {/* Left: 2x2 Keycap Directory */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-3.5">
                {browseColumns.map((column, index) => (
                  <BrowseColumn
                    key={column.id}
                    column={column}
                    firstLinkRef={index === 0 ? firstItemRef : undefined}
                    onHoverItem={handleColumnHover[index]}
                    onNavigate={onClose}
                    pathname={pathname}
                  />
                ))}
              </div>

              {/* Center luminous divider */}
              <div
                aria-hidden="true"
                className="relative hidden w-px items-center justify-center bg-gradient-to-b from-transparent via-white/[0.14] to-transparent lg:flex"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full transition-colors duration-150"
                  style={{
                    backgroundColor: activePreview.accent,
                    boxShadow: `0 0 10px ${activePreview.accent}`,
                  }}
                />
              </div>

              {/* Right: Compact Route Preview + Upcoming Labs */}
              <div className="flex flex-col justify-between gap-3.5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[9.5px] font-bold uppercase tracking-[0.18em]"
                      style={{
                        fontFamily: 'var(--font-code), "JetBrains Mono", monospace',
                        color: activePreview.accent,
                      }}
                    >
                      {activePreview.group} // Preview
                    </span>
                    {activePreview.item.status === 'coming' ? (
                      <span
                        className="rounded border border-[#ffcf4a]/35 bg-[#ffcf4a]/10 px-1.5 py-[1px] text-[8.5px] font-bold uppercase tracking-[0.12em] text-[#ffe074]"
                        style={{ fontFamily: 'var(--font-code), "JetBrains Mono", monospace' }}
                      >
                        Coming Soon
                      </span>
                    ) : activePreview.item.status === 'beta' ? (
                      <span
                        className="rounded border border-[#00d4b8]/35 bg-[#00d4b8]/10 px-1.5 py-[1px] text-[8.5px] font-bold uppercase tracking-[0.12em] text-[#5eead4]"
                        style={{ fontFamily: 'var(--font-code), "JetBrains Mono", monospace' }}
                      >
                        Beta
                      </span>
                    ) : (
                      <span
                        className="inline-flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#2dd4a0]"
                        style={{ fontFamily: 'var(--font-code), "JetBrains Mono", monospace' }}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-[#2dd4a0]" />
                        Ready
                      </span>
                    )}
                  </div>

                  <div className="mt-2 flex items-center gap-2.5">
                    <kbd
                      className="inline-flex h-8 min-w-[32px] shrink-0 items-center justify-center rounded-[8px] border px-1.5 text-xs font-bold uppercase text-white"
                      style={{
                        fontFamily: 'var(--font-code), "JetBrains Mono", monospace',
                        background: `linear-gradient(180deg, ${activePreview.accent}35, ${activePreview.accent}14)`,
                        borderColor: `${activePreview.accent}80`,
                        boxShadow: `0 0 14px ${activePreview.accent}28, inset 0 1px 0 rgba(255,255,255,0.2)`,
                      }}
                    >
                      {activePreview.item.keycap ?? '↵'}
                    </kbd>
                    <div className="min-w-0">
                      <h3
                        className="brand-gradient-text truncate text-lg font-bold tracking-tight"
                        style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
                      >
                        {activePreview.item.label}
                      </h3>
                      <p
                        className="truncate text-[10.5px] text-[#6b7f99]"
                        style={{ fontFamily: 'var(--font-code), "JetBrains Mono", monospace' }}
                      >
                        {activePreview.item.href}
                      </p>
                    </div>
                  </div>

                  <p className="mt-2 min-h-[2.2rem] text-xs leading-relaxed text-[#9fb1c8]">
                    {activePreview.item.description}
                  </p>
                </div>

                {/* Compact Upcoming Labs list */}
                <div className="border-t border-white/[0.07] pt-3">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span
                      className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#ffcf4a]"
                      style={{ fontFamily: 'var(--font-code), "JetBrains Mono", monospace' }}
                    >
                      Upcoming // Labs
                    </span>
                    <span
                      className="text-[9.5px] uppercase tracking-[0.12em] text-[#6b7f99]"
                      style={{ fontFamily: 'var(--font-code), "JetBrains Mono", monospace' }}
                    >
                      In Progress
                    </span>
                  </div>

                  <div className="divide-y divide-white/[0.06]">
                    {upcomingBrowseLinks.map((item) => {
                      const active = isNavPathActive(pathname, item.href)

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onMouseEnter={() => handleUpcomingHover(item)}
                          onFocus={() => handleUpcomingHover(item)}
                          onClick={onClose}
                          className={cn(
                            'group flex items-center justify-between gap-2 rounded-lg px-1.5 py-1.5 transition-colors duration-100 outline-none focus-visible:ring-2 focus-visible:ring-[#ffcf4a]/40 hover:![transform:none]',
                            active ? 'bg-[#ffcf4a]/[0.07]' : 'hover:bg-white/[0.04]'
                          )}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <kbd
                              className="inline-flex h-5 min-w-[24px] shrink-0 items-center justify-center rounded-[5px] border border-white/[0.08] bg-[#0c1322] px-1 text-[9.5px] font-bold uppercase text-[#7f8ca8] transition-colors group-hover:border-[#ffcf4a]/45 group-hover:text-[#ffe074]"
                              style={{
                                fontFamily: 'var(--font-code), "JetBrains Mono", monospace',
                                boxShadow: KEYCAP_SHADOW,
                              }}
                            >
                              {item.keycap}
                            </kbd>
                            <span
                              className="truncate text-[12.5px] font-medium text-slate-200 group-hover:text-white"
                              style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
                            >
                              {item.label}
                            </span>
                          </div>

                          <span
                            className="shrink-0 rounded border border-[#ffcf4a]/30 bg-[#ffcf4a]/10 px-1.5 py-[1px] text-[8.5px] font-bold uppercase tracking-[0.1em] text-[#ffe074]"
                            style={{ fontFamily: 'var(--font-code), "JetBrains Mono", monospace' }}
                          >
                            Coming Soon
                          </span>
                        </Link>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
