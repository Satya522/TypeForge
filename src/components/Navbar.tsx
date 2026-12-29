'use client'

import { useSession, signIn, signOut } from 'next-auth/react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion'
import {
  Menu,
  ArrowRight,
} from 'lucide-react'
import {
  KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { cn } from '@/lib/utils'
import BrowseMegaMenu from '@/components/navigation/BrowseMegaMenu'
import MobileNavDrawer from '@/components/navigation/MobileNavDrawer'
import NavBrand from '@/components/navigation/NavBrand'
import NavPrimaryLinks from '@/components/navigation/NavPrimaryLinks'
import NavUserActions from '@/components/navigation/NavUserActions'

const smoothSpring = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 34,
  mass: 0.8,
}

const softEase = [0.22, 1, 0.36, 1] as const

const fullHeaderVariants: Variants = {
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: smoothSpring,
  },
  hidden: {
    opacity: 0,
    y: -12,
    scale: 0.985,
    filter: 'blur(3px)',
    transition: { duration: 0.26, ease: softEase },
  },
}

const compactVariants: Variants = {
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: { ...smoothSpring, delay: 0.04 },
  },
  hidden: {
    opacity: 0,
    y: -8,
    scale: 0.96,
    filter: 'blur(3px)',
    transition: { duration: 0.2, ease: softEase },
  },
}

export default function Navbar() {
  const sessionResult = useSession()
  const session = sessionResult?.data
  const pathname = usePathname() ?? '/'
  const prefersReducedMotion = useReducedMotion()
  const isImmersivePracticeRoute = pathname.startsWith('/practice/')

  const [navHidden, setNavHidden] = useState(isImmersivePracticeRoute)
  const [isScrolled, setIsScrolled] = useState(false)
  const lastScrollYRef = useRef(0)
  const tickingRef = useRef(false)



  const [isBrowseMenuOpen, setIsBrowseMenuOpen] = useState(false)
  const browseCloseTimerRef = useRef<number | null>(null)
  const browseTriggerRef = useRef<HTMLButtonElement>(null)
  const firstBrowseItemRef = useRef<HTMLAnchorElement>(null)

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const navRef = useRef<HTMLDivElement>(null)

  const AUTO_HIDE_PATHS = ['/learn', '/practice', '/roadmap', '/games', '/analytics']
  const shouldApplyAutoHide = AUTO_HIDE_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))

  const isIdleRef = useRef(isImmersivePracticeRoute)
  const idleTimerRef = useRef<number | null>(null)
  const [isIdle, setIsIdle] = useState(isImmersivePracticeRoute)

  // Interaction tracking for auto-hide paths
  useEffect(() => {
    if (!shouldApplyAutoHide) {
      setIsIdle(false)
      isIdleRef.current = false
      return
    }

    const isControlInteraction = (target: EventTarget | null) => {
      const activeElement = document.activeElement
      if (
        activeElement instanceof HTMLElement &&
        activeElement.closest(
          'select, option, input, textarea, [role="combobox"], [data-nav-reveal-blocker]'
        )
      ) {
        return true
      }

      return (
        target instanceof Element &&
        Boolean(
          target.closest(
            'select, option, input, textarea, [role="combobox"], [data-nav-reveal-blocker]'
          )
        )
      )
    }

    const resetIdle = (options?: { forceReveal?: boolean }) => {
      setIsIdle(false)
      isIdleRef.current = false
      if (options?.forceReveal) {
        setNavHidden(false)
      }
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current)
      const idleDelay = isImmersivePracticeRoute ? 3000 : 8000
      idleTimerRef.current = window.setTimeout(() => {
        setIsIdle(true)
        isIdleRef.current = true
      }, idleDelay)
    }

    if (isImmersivePracticeRoute) {
      setNavHidden(true)
      setIsIdle(true)
      isIdleRef.current = true
    } else {
      resetIdle()
    }

    const onMouseMove = (e: MouseEvent) => {
      const revealBand = isImmersivePracticeRoute ? 12 : 80

      if (e.clientY <= revealBand && !isControlInteraction(e.target)) {
        resetIdle({ forceReveal: true })
      } else if (!isIdleRef.current && !isControlInteraction(e.target)) {
        resetIdle()
      }
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (isImmersivePracticeRoute && event.key !== 'Escape') return
      resetIdle({ forceReveal: true })
    }

    const onClick = (event: MouseEvent) => {
      if (isImmersivePracticeRoute || isControlInteraction(event.target)) return
      resetIdle({ forceReveal: true })
    }

    const onScroll = () => {
      if (isImmersivePracticeRoute) {
        setNavHidden(true)
        setIsIdle(true)
        isIdleRef.current = true
        return
      }
      resetIdle()
    }

    const onFocusIn = (event: FocusEvent) => {
      if (isImmersivePracticeRoute || isControlInteraction(event.target)) return
      resetIdle({ forceReveal: true })
    }

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('click', onClick)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('focusin', onFocusIn)

    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('click', onClick)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('focusin', onFocusIn)
    }
  }, [isImmersivePracticeRoute, shouldApplyAutoHide])

  useEffect(() => {
    if (isImmersivePracticeRoute) {
      setNavHidden(true)
      setIsIdle(true)
      isIdleRef.current = true
      setIsBrowseMenuOpen(false)
      return
    }

    setIsIdle(false)
    isIdleRef.current = false
  }, [isImmersivePracticeRoute, pathname])

  const handleSignOut = useCallback(() => {
    void signOut({ callbackUrl: '/login' })
  }, [])

  /* ── Scroll direction detection with 6px deadzone ── */
  useEffect(() => {
    const HIDE_THRESHOLD = 80
    const SHOW_THRESHOLD = 40
    const DELTA_THRESHOLD = 6

    const updateScroll = () => {
      const currentY = window.scrollY
      const prevY = lastScrollYRef.current
      const delta = currentY - prevY

      setIsScrolled(currentY > 10)

      if (currentY < SHOW_THRESHOLD) {
        setNavHidden(false)
      } else if (delta > DELTA_THRESHOLD && currentY > HIDE_THRESHOLD) {
        setNavHidden(true)
        setIsBrowseMenuOpen(false)
      } else if (delta < -DELTA_THRESHOLD) {
        setNavHidden(false)
      }

      lastScrollYRef.current = currentY
      tickingRef.current = false
    }

    const onScroll = () => {
      if (!tickingRef.current) {
        tickingRef.current = true
        requestAnimationFrame(updateScroll)
      }
    }

    lastScrollYRef.current = window.scrollY
    updateScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* ── Browse menu helpers ── */
  const clearBrowseCloseTimer = () => {
    if (browseCloseTimerRef.current) {
      window.clearTimeout(browseCloseTimerRef.current)
      browseCloseTimerRef.current = null
    }
  }

  const openBrowseMenu = () => {
    clearBrowseCloseTimer()
    setIsBrowseMenuOpen(true)
  }

  const closeBrowseMenu = (options?: { returnFocus?: boolean }) => {
    clearBrowseCloseTimer()
    setIsBrowseMenuOpen(false)
    if (options?.returnFocus) {
      window.requestAnimationFrame(() => browseTriggerRef.current?.focus())
    }
  }

  const scheduleBrowseMenuClose = () => {
    clearBrowseCloseTimer()
    browseCloseTimerRef.current = window.setTimeout(() => {
      setIsBrowseMenuOpen(false)
    }, 240)
  }

  const handleBrowseTriggerKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>
  ) => {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openBrowseMenu()
    }
    if (event.key === 'Escape') {
      event.preventDefault()
      closeBrowseMenu({ returnFocus: true })
    }
  }

  useEffect(() => {
    closeBrowseMenu()
    setIsMobileMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [isMobileMenuOpen])

  useEffect(() => {
    if (!isBrowseMenuOpen && !isMobileMenuOpen) return
    const handlePointerDown = (event: MouseEvent) => {
      if (isBrowseMenuOpen && !navRef.current?.contains(event.target as Node)) {
        closeBrowseMenu()
      }

    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeBrowseMenu({ returnFocus: isBrowseMenuOpen })
        setIsMobileMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isBrowseMenuOpen, isMobileMenuOpen])

  useEffect(
    () => () => {
      clearBrowseCloseTimer()
    },
    []
  )

  const isAuthRoute =
    pathname === '/login' ||
    pathname === '/register' ||
    pathname.startsWith('/login/') ||
    pathname.startsWith('/register/')

  if (isAuthRoute) {
    return null
  }

  const fullNavIsHidden = navHidden && !isBrowseMenuOpen
  const isDesktopIdle = shouldApplyAutoHide && isIdle

  return (
    <>
      {/* ═══════════════════════════════════════════════════════════
       *  FULL DESKTOP HEADER — Brand outside + Nav Pill
       *  Hides on scroll down with blur + spring
       * ═══════════════════════════════════════════════════════════ */}
      <motion.header
        ref={navRef}
        variants={prefersReducedMotion ? undefined : fullHeaderVariants}
        initial="visible"
        animate={fullNavIsHidden || isDesktopIdle ? 'hidden' : 'visible'}
        style={{ pointerEvents: fullNavIsHidden || (isDesktopIdle && isImmersivePracticeRoute) ? 'none' : 'auto' }}
        className="fixed top-0 left-0 right-0 z-50 hidden pt-3.5 lg:block"
      >
        <div className="relative mx-auto flex w-[min(calc(100%-32px),1240px)] items-center justify-center">
          {/* ── Brand: OUTSIDE the pill, anchored left ── */}
          <div className="absolute left-0 z-10">
            <NavBrand pathname={pathname} />
          </div>

          {/* ── Main Nav Pill ── */}
          <nav
            className={cn(
              'nav-noise relative ml-[180px] flex items-center rounded-full border backdrop-blur-2xl transition-all duration-500 ease-out',
              isScrolled
                ? 'border-white/[0.1] bg-gradient-to-b from-[#111827]/95 to-[#0a1120]/95 shadow-[0_8px_32px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.04),inset_0_1px_0_rgba(255,255,255,0.08)]'
                : 'border-white/[0.08] bg-gradient-to-b from-[#0f172a]/90 to-[#080f1e]/90 shadow-[0_12px_40px_rgba(0,0,0,0.4),0_0_0_1px_rgba(255,255,255,0.03),inset_0_1px_0_rgba(255,255,255,0.06)]'
            )}
          >
            <div className="flex items-center p-1.5 gap-0.5">
              {/* Nav links */}
              <NavPrimaryLinks
                browseTriggerRef={browseTriggerRef}
                isBrowseOpen={isBrowseMenuOpen}
                onBrowseTriggerClick={() => setIsBrowseMenuOpen((o) => !o)}
                onBrowseTriggerEnter={openBrowseMenu}
                onBrowseTriggerKeyDown={handleBrowseTriggerKeyDown}
                onBrowseTriggerLeave={scheduleBrowseMenuClose}
                pathname={pathname}
              />

              {/* Spacer / Auth actions */}
              <NavUserActions
                onSignIn={() => signIn()}
                onSignOut={handleSignOut}
                pathname={pathname}
                session={session ?? null}
              />
            </div>

            {/* Nav links + Auth actions */}
          </nav>

          {/* Browse mega menu centered across header */}
          <BrowseMegaMenu
            firstItemRef={firstBrowseItemRef}
            onClose={closeBrowseMenu}
            onHoverEnd={scheduleBrowseMenuClose}
            onHoverStart={openBrowseMenu}
            open={isBrowseMenuOpen}
            pathname={pathname}
          />
        </div>
      </motion.header>

      {/* Browse scrim (no full-screen blur or hover transform for 60fps smoothness) */}
      <AnimatePresence>
        {isBrowseMenuOpen && (
          <motion.button
            type="button"
            aria-label="Close browse menu"
            className="fixed inset-0 z-40 hidden bg-black/45 hover:![transform:none] lg:block"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: softEase }}
            onClick={() => closeBrowseMenu()}
          />
        )}
      </AnimatePresence>

      <motion.div
        variants={prefersReducedMotion ? undefined : compactVariants}
        initial="hidden"
        animate={(fullNavIsHidden && !isDesktopIdle) ? 'visible' : 'hidden'}
        style={{ pointerEvents: (fullNavIsHidden && !isDesktopIdle) ? 'auto' : 'none' }}
        className="fixed left-5 top-4 z-50 hidden items-center rounded-full border border-white/[0.1] bg-gradient-to-b from-[#111827]/95 to-[#0a1120]/95 px-3 py-1 shadow-[0_8px_32px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl lg:flex"
      >
        <NavBrand pathname={pathname} compact />
      </motion.div>

      {/* ═══════════════════════════════════════════════════════════
       *  COMPACT CONTROLS — Black CTA pill + Hamburger circle
       *  Hamburger click restores the full navbar
       * ═══════════════════════════════════════════════════════════ */}
      <motion.div
        variants={prefersReducedMotion ? undefined : compactVariants}
        initial="hidden"
        animate={(fullNavIsHidden && !isDesktopIdle) ? 'visible' : 'hidden'}
        style={{ pointerEvents: (fullNavIsHidden && !isDesktopIdle) ? 'auto' : 'none' }}
        className="fixed top-4 right-5 z-50 hidden items-center gap-2.5 lg:flex"
      >
        <Link href="/register">
          <motion.span
            whileHover={prefersReducedMotion ? undefined : { scale: 1.035, y: -1 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.975 }}
            className="group inline-flex items-center gap-1.5 rounded-full bg-[#1a73e8] px-5 py-3 text-[13px] font-semibold text-white shadow-[0_2px_8px_rgba(26,115,232,0.3),0_16px_44px_rgba(26,115,232,0.22)] transition-all duration-200 hover:bg-[#236ff2] hover:shadow-[0_4px_14px_rgba(26,115,232,0.42),0_18px_48px_rgba(26,115,232,0.28)]"
          >
            Start typing
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </motion.span>
        </Link>

        <motion.button
          type="button"
          onClick={() => setNavHidden(false)}
          whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
          aria-label="Show navigation"
          className="relative flex h-[46px] w-[46px] items-center justify-center rounded-full border border-white/[0.1] bg-gradient-to-b from-[#111827]/95 to-[#0a1120]/95 shadow-[0_8px_32px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl transition-all duration-200 hover:bg-[#0f1d32] hover:shadow-[0_14px_44px_rgba(0,0,0,0.55)]"
        >
          <Menu className="h-[18px] w-[18px] text-[#6fa7ff]" />
        </motion.button>
      </motion.div>

      {/* ═══════════════════════════════════════════════════════════
       *  MOBILE: Brand + hamburger → drawer
       * ═══════════════════════════════════════════════════════════ */}
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 transition-all duration-300 lg:hidden',
          isScrolled
            ? 'border-b border-white/[0.06] bg-[#02050b]/85 backdrop-blur-xl shadow-[0_8px_30px_rgba(0,0,0,0.35)]'
            : 'bg-transparent'
        )}
      >
        <NavBrand pathname={pathname} />
        <motion.button
          type="button"
          whileHover={prefersReducedMotion ? undefined : { scale: 1.06 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
          onClick={() => setIsMobileMenuOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-[#07101f]/88 text-[#9fcbff] shadow-[0_12px_30px_rgba(0,0,0,0.24),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl transition-all hover:bg-[#0c1830] hover:text-white"
          aria-expanded={isMobileMenuOpen}
          aria-label="Open navigation menu"
        >
          <Menu className="h-[18px] w-[18px]" />
        </motion.button>
      </header>

      <MobileNavDrawer
        onClose={() => setIsMobileMenuOpen(false)}
        onSignIn={() => signIn()}
        onSignOut={handleSignOut}
        open={isMobileMenuOpen}
        pathname={pathname}
        session={session ?? null}
      />
    </>
  )
}
