"use client";

import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { KeyboardEvent, Ref, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { isBrowsePathActive, isNavPathActive, primaryNavLinks } from './nav-data';

type NavPrimaryLinksProps = {
  browseTriggerRef: Ref<HTMLButtonElement>;
  isBrowseOpen: boolean;
  onBrowseTriggerClick: () => void;
  onBrowseTriggerEnter: () => void;
  onBrowseTriggerKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  onBrowseTriggerLeave: () => void;
  pathname: string;
};

const BROWSE_KEY = '__browse__';

export default function NavPrimaryLinks({
  browseTriggerRef,
  isBrowseOpen,
  onBrowseTriggerClick,
  onBrowseTriggerEnter,
  onBrowseTriggerKeyDown,
  onBrowseTriggerLeave,
  pathname,
}: NavPrimaryLinksProps) {
  const [pendingActiveKey, setPendingActiveKey] = useState<string | null>(null);
  const pendingClearTimerRef = useRef<number | null>(null);

  const browseActive = isBrowsePathActive(pathname);
  const activeKey = browseActive
    ? BROWSE_KEY
    : primaryNavLinks.find((link) => isNavPathActive(pathname, link.href))?.href ?? null;
  const routeActiveKey = pendingActiveKey || activeKey;

  useEffect(() => {
    if (pendingActiveKey && pendingActiveKey === activeKey) {
      setPendingActiveKey(null);
    }
  }, [activeKey, pendingActiveKey]);

  useEffect(() => {
    return () => {
      if (pendingClearTimerRef.current) {
        window.clearTimeout(pendingClearTimerRef.current);
      }
    };
  }, []);

  const lockPendingTarget = (key: string) => {
    if (pendingClearTimerRef.current) {
      window.clearTimeout(pendingClearTimerRef.current);
    }

    setPendingActiveKey(key);
    pendingClearTimerRef.current = window.setTimeout(() => {
      setPendingActiveKey(null);
      pendingClearTimerRef.current = null;
    }, 1500);
  };

  const allItems = [
    ...primaryNavLinks.map((link) => ({ key: link.href, label: link.label, type: 'link' as const, href: link.href })),
    { key: BROWSE_KEY, label: 'Browse', type: 'browse' as const, href: '' },
  ];

  return (
    <div className="relative flex items-center gap-0.5">
      {allItems.map((item) => {
        const isActive = routeActiveKey === item.key;

        if (item.type === 'browse') {
          const isBrowseLit = isActive || isBrowseOpen;
          return (
            <button
              key={item.key}
              ref={browseTriggerRef}
              type="button"
              aria-controls="browse-mega-menu"
              aria-expanded={isBrowseOpen}
              aria-haspopup="dialog"
              aria-label="Browse all TypeForge sections"
              className={cn(
                'group relative inline-flex h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-full px-[18px] text-[13.5px] font-[520] leading-none tracking-[-0.01em] outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-white/20 hover:![transform:none]',
                isBrowseLit
                  ? 'border border-white/[0.08] bg-white/[0.10] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                  : 'border border-transparent text-[#9aa0a6] hover:bg-white/[0.06] hover:text-white'
              )}
              onClick={() => {
                lockPendingTarget(BROWSE_KEY);
                onBrowseTriggerClick();
              }}
              onKeyDown={onBrowseTriggerKeyDown}
              onMouseEnter={() => {
                onBrowseTriggerEnter();
              }}
              onMouseLeave={() => {
                onBrowseTriggerLeave();
              }}
            >
              <span className="relative z-10">{item.label}</span>
              <ChevronDown
                className={cn(
                  'relative z-10 h-4 w-4 transition-transform duration-150',
                  isBrowseOpen && 'rotate-180',
                  isBrowseLit ? 'text-white' : 'text-[#9aa0a6] group-hover:text-white'
                )}
              />
            </button>
          );
        }

        return (
          <Link
            key={item.key}
            href={item.href}
            aria-current={isNavPathActive(pathname, item.href) ? 'page' : undefined}
            onClick={() => lockPendingTarget(item.key)}
            className={cn(
              'group relative inline-flex h-[36px] shrink-0 items-center justify-center rounded-full px-[18px] text-[13.5px] font-[520] leading-none tracking-[-0.01em] outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-white/20 hover:![transform:none]',
              isActive
                ? 'border border-white/[0.08] bg-white/[0.10] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                : 'border border-transparent text-[#9aa0a6] hover:bg-white/[0.06] hover:text-white'
            )}
          >
            <span className="relative z-10">{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
