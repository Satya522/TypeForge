"use client";

import Link from 'next/link';
import { memo, Ref, type CSSProperties } from 'react';
import { cn } from '@/lib/utils';
import { BrowseColumnData, isNavPathActive, NavItem } from './nav-data';

const KEYCAP_SHADOW =
  '0 2px 4px -1px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -2px 0 rgba(0,0,0,0.6)';

type BrowseColumnProps = {
  column: BrowseColumnData;
  firstLinkRef?: Ref<HTMLAnchorElement>;
  onHoverItem: (item: NavItem) => void;
  onNavigate?: () => void;
  pathname: string;
};

const BrowseColumn = memo(function BrowseColumn({
  column,
  firstLinkRef,
  onHoverItem,
  onNavigate,
  pathname,
}: BrowseColumnProps) {
  return (
    <div className="flex flex-col">
      {/* Compact track header */}
      <div className="mb-1.5 flex items-center justify-between border-b border-white/[0.06] pb-1.5">
        <div className="flex items-center gap-1.5">
          <span
            className="text-[10px] font-bold tracking-[0.16em]"
            style={{
              fontFamily: 'var(--font-code), "JetBrains Mono", monospace',
              color: column.accent,
            }}
          >
            {column.code}
          </span>
          <span
            className="text-[12.5px] font-bold tracking-tight text-white/95"
            style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
          >
            {column.title}
          </span>
        </div>
        <span
          aria-hidden="true"
          className="h-[2px] w-6 rounded-full opacity-75"
          style={{
            background: `linear-gradient(90deg, ${column.accent}, transparent)`,
          }}
        />
      </div>

      {/* Tactile Keycap Rows (CSS hover for zero-lag response) */}
      <div className="space-y-0.5">
        {column.links.map((link, linkIdx) => {
          const active = isNavPathActive(pathname, link.href);

          return (
            <Link
              key={link.href}
              href={link.href}
              ref={firstLinkRef && linkIdx === 0 ? firstLinkRef : undefined}
              onMouseEnter={() => onHoverItem(link)}
              onFocus={() => onHoverItem(link)}
              onClick={onNavigate}
              style={{ '--track-accent': column.accent } as CSSProperties}
              className={cn(
                'group flex items-center justify-between gap-2 rounded-lg px-2 py-1 transition-colors duration-100 outline-none focus-visible:ring-2 focus-visible:ring-[#4f8dfd]/50 hover:![transform:none]',
                active ? 'bg-white/[0.07]' : 'hover:bg-white/[0.045]'
              )}
            >
              <div className="flex min-w-0 items-center gap-2">
                <kbd
                  className={cn(
                    'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] border text-[10px] font-bold uppercase transition-colors duration-100 group-hover:translate-y-[1px] group-hover:border-white/30 group-hover:text-white',
                    active ? 'text-white' : 'border-white/[0.1] bg-[#0c1322] text-slate-400'
                  )}
                  style={{
                    fontFamily: 'var(--font-code), "JetBrains Mono", monospace',
                    ...(active
                      ? {
                          background: `linear-gradient(180deg, ${column.accent}33, ${column.accent}14)`,
                          borderColor: `${column.accent}88`,
                          boxShadow: `0 0 12px ${column.accent}33`,
                        }
                      : { boxShadow: KEYCAP_SHADOW }),
                  }}
                >
                  {link.keycap ?? '·'}
                </kbd>

                <span
                  className={cn(
                    'truncate text-[13px] font-medium tracking-[-0.01em] transition-colors duration-100',
                    active ? 'font-semibold text-white' : 'text-slate-300 group-hover:text-white'
                  )}
                  style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
                >
                  {link.label}
                </span>

                {link.status === 'beta' && (
                  <span
                    className="rounded border border-[#00d4b8]/35 bg-[#00d4b8]/10 px-1 py-[1px] text-[8.5px] font-bold uppercase tracking-[0.1em] text-[#5eead4]"
                    style={{ fontFamily: 'var(--font-code), "JetBrains Mono", monospace' }}
                  >
                    Beta
                  </span>
                )}
              </div>

              <span
                className={cn(
                  'shrink-0 text-[10px] transition-opacity duration-100',
                  active ? 'opacity-90' : 'opacity-0 group-hover:opacity-80'
                )}
                style={{
                  fontFamily: 'var(--font-code), "JetBrains Mono", monospace',
                  color: column.accent,
                }}
              >
                →
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
});

export default BrowseColumn;
