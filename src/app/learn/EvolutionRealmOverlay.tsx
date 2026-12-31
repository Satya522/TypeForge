'use client';

import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useMotionValue, useMotionTemplate, useTransform, useSpring } from 'framer-motion';
import { 
  Zap, Shield, Eye, Brain, Radar, 
  Crosshair, Code, EyeOff, Activity, Flame, 
  Target, Aperture, Waves, Ghost, Crown,
  Lock, ArrowRight, X, Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useEffect, useRef } from 'react';
import { ExpandedSkillModal } from './MasteryChallengeSystem';
import { toast } from 'sonner';
import Lenis from 'lenis';
import { Outfit, Bricolage_Grotesque } from 'next/font/google';

const outfit = Outfit({ subsets: ['latin'] });
const bricolage = Bricolage_Grotesque({ subsets: ['latin'], weight: ['700', '800'] });

type Rarity = 'Common' | 'Rare' | 'Epic' | 'Legendary';

export interface Skill {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  rarity: Rarity;
  xpReward: number;
  isUnlocked: boolean;
  progress: number;
}

const STORAGE_KEY = 'typeforge_evolution_mastered';

const UNIQUE_SKILLS: Skill[] = [
  { id: 'parallel_processing', name: 'Parallel Processing', description: 'Train brain multitasking and rapid context switching across 3 parallel typing boxes.', icon: Activity, rarity: 'Epic', xpReward: 500, isUnlocked: true, progress: 0 },
  { id: 'devour_engine', name: 'Devour Engine', description: 'Train ultra-fast text consumption before signal entropy drains to zero.', icon: Zap, rarity: 'Legendary', xpReward: 800, isUnlocked: true, progress: 0 },
  { id: 'infinite_recall', name: 'Infinite Recall', description: 'Memorize the cipher during the countdown flash, then recall it cleanly.', icon: Brain, rarity: 'Legendary', xpReward: 1000, isUnlocked: true, progress: 0 },
  { id: 'phantom_reflex', name: 'Phantom Reflex', description: 'React instantly when the ghost signal flashes across the cortex.', icon: Ghost, rarity: 'Epic', xpReward: 700, isUnlocked: true, progress: 0 },
  { id: 'chaos_sync', name: 'Chaos Sync', description: 'Maintain typing stability through screen distortions and shifting geometry.', icon: Target, rarity: 'Legendary', xpReward: 1500, isUnlocked: true, progress: 0 },
  { id: 'hyper_focus', name: 'Hyper Focus Core', description: 'Zero-tolerance endurance. A single mistyped key resets the protocol.', icon: Aperture, rarity: 'Epic', xpReward: 900, isUnlocked: true, progress: 0 },
  { id: 'code_assimilation', name: 'Code Assimilation', description: 'Developer-level syntax assimilation across TypeScript, SQL, Regex, and CLI.', icon: Code, rarity: 'Rare', xpReward: 400, isUnlocked: true, progress: 0 },
  { id: 'flow_state', name: 'Flow State', description: 'Continuous rhythm typing. Pausing longer than 1.6s breaks the chain.', icon: Waves, rarity: 'Epic', xpReward: 800, isUnlocked: true, progress: 0 },
  { id: 'precision_dominion', name: 'Precision Dominion', description: 'Surgical control across dense punctuation and mixed symbol sequences.', icon: Crosshair, rarity: 'Legendary', xpReward: 2000, isUnlocked: true, progress: 0 },
  { id: 'keyboard_instinct', name: 'Keyboard Instinct', description: 'Blind touch-typing protocol where typed keystrokes turn into masked stars.', icon: EyeOff, rarity: 'Legendary', xpReward: 5000, isUnlocked: true, progress: 0 },
];

const rarityColors = {
  Common: 'from-blue-500 to-cyan-400',
  Rare: 'from-emerald-500 to-teal-400',
  Epic: 'from-purple-500 to-pink-500',
  Legendary: 'from-amber-400 to-orange-500'
};

const rarityText = {
  Common: 'text-cyan-400',
  Rare: 'text-emerald-400',
  Epic: 'text-fuchsia-400',
  Legendary: 'text-amber-400'
};

function SkillCard({ skill, onClick }: { skill: Skill; onClick: () => void }) {
  const Icon = skill.icon;
  const isLocked = !skill.isUnlocked;
  
  // 3D Tilt Logic
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);
  
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

  function handleMouseMove(e: React.MouseEvent) {
    if (!ref.current || isLocked) return;
    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    
    // For Tilt
    const mouseXPos = e.clientX - rect.left;
    const mouseYPos = e.clientY - rect.top;
    const xPct = mouseXPos / width - 0.5;
    const yPct = mouseYPos / height - 0.5;
    x.set(xPct);
    y.set(yPct);
    
    // For Spotlight Glow
    mouseX.set(mouseXPos);
    mouseY.set(mouseYPos);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  const glowColors = {
    Common: 'rgba(6,182,212,0.3)',
    Rare: 'rgba(16,185,129,0.3)',
    Epic: 'rgba(217,70,239,0.3)',
    Legendary: 'rgba(245,158,11,0.4)'
  };

  const spotlightBackground = useMotionTemplate`
    radial-gradient(
      600px circle at ${mouseX}px ${mouseY}px,
      ${glowColors[skill.rarity]},
      transparent 80%
    )
  `;

  return (
    <motion.div
      ref={ref}
      layoutId={`skill-${skill.id}`}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX: !isLocked ? rotateX : 0,
        rotateY: !isLocked ? rotateY : 0,
        transformStyle: "preserve-3d",
      }}
      className={cn(
        "group relative flex h-full w-full flex-col rounded-3xl border bg-[#020202]/90 backdrop-blur-xl overflow-hidden shadow-2xl transition-all duration-300 cursor-pointer min-h-[220px]",
        isLocked 
          ? "border-white/[0.03] grayscale hover:grayscale-0" 
          : "border-white/[0.08] hover:border-white/[0.2] shadow-[0_0_0_1px_rgba(255,255,255,0.02)]"
      )}
    >
      {!isLocked && (
        <>
          <motion.div
            className="pointer-events-none absolute -inset-px rounded-3xl opacity-0 transition duration-500 group-hover:opacity-100 z-20"
            style={{ background: spotlightBackground }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
        </>
      )}

      <div 
        className={cn(
          "relative z-10 flex h-full flex-col p-6 sm:p-8 m-[1px] rounded-[23px] overflow-hidden",
          isLocked ? "bg-[#050505]" : "bg-[#050505]/95 group-hover:bg-black/40 transition-colors duration-500"
        )}
        style={{ transform: "translateZ(30px)" }} // Pop out effect on tilt
      >
        
        {/* Dynamic Scanline Effect */}
        {!isLocked && <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.1)_50%)] bg-[length:100%_4px] opacity-0 group-hover:opacity-20 pointer-events-none transition-opacity duration-500 z-0" />}

        <div className="flex items-start justify-between mb-6 relative z-10">
          <div className={cn(
            "inline-flex items-center justify-center w-14 h-14 rounded-2xl border transition-all duration-500 group-hover:scale-110 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]",
            isLocked 
              ? "bg-zinc-900 border-white/[0.05]" 
              : `bg-gradient-to-br ${rarityColors[skill.rarity]} bg-opacity-20 border-white/20 shadow-[0_0_20px_rgba(255,255,255,0.1)]`
          )}>
            {isLocked ? (
              <Lock className="h-6 w-6 text-zinc-500" />
            ) : (
              <Icon className="h-7 w-7 text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
            )}
          </div>
          
          <div className="flex flex-col items-end gap-1 text-right">
            <span className={cn(
              "text-[10px] font-black uppercase tracking-[0.25em] px-3 py-1 rounded-full border",
              isLocked ? "bg-zinc-900 border-white/5 text-zinc-600" : `bg-black/50 border-white/10 ${rarityText[skill.rarity]} shadow-[0_0_15px_rgba(0,0,0,0.5)]`
            )}>
              {skill.progress >= 100 ? 'MASTERED' : skill.rarity}
            </span>
          </div>
        </div>
        
        <h3 className={cn(
          "text-[24px] font-bold tracking-tight mb-2 relative z-10",
          isLocked ? "text-zinc-500" : "text-white"
        )} style={{ transform: "translateZ(40px)" }}>
          {skill.name}
        </h3>
        <p className={cn(
          "text-[14px] leading-relaxed max-w-[95%] mb-8 relative z-10",
          isLocked ? "text-zinc-600" : "text-zinc-300"
        )} style={{ transform: "translateZ(20px)" }}>
          {skill.description}
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-white/[0.08] pt-6 relative z-10" style={{ transform: "translateZ(30px)" }}>
          <span className="text-[12px] font-bold tracking-widest flex items-center gap-2 text-zinc-500">
             <Sparkles className={cn("w-4 h-4", isLocked ? "text-zinc-600" : "text-amber-400 drop-shadow-[0_0_5px_rgba(251,191,36,0.5)]")} />
             <span className={cn(!isLocked && "text-zinc-300")}>+{skill.xpReward} MASTERY XP</span>
          </span>
          <span className={cn(
            "flex items-center gap-2 text-[13px] font-black tracking-[0.15em] transition-all duration-300",
            isLocked ? "text-zinc-700" : "text-zinc-400 opacity-60 group-hover:opacity-100 group-hover:text-white"
          )}>
            {isLocked ? 'LOCKED' : 'ENTER'} {!isLocked && <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />}
          </span>
        </div>

        {isLocked && skill.progress > 0 && (
          <div className="absolute bottom-0 left-0 h-1.5 bg-white/[0.02] w-full overflow-hidden">
            <div 
              className="h-full bg-zinc-700 shadow-[0_0_10px_rgba(255,255,255,0.1)]" 
              style={{ width: `${skill.progress}%` }}
            />
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function EvolutionRealmOverlay({ 
  isOpen, 
  onClose 
}: { 
  isOpen: boolean; 
  onClose: () => void 
}) {
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    let localIds: string[] = [];
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) localIds = JSON.parse(saved);
    } catch {}
    if (localIds.length > 0) setMasteredIds(localIds);

    fetch('/api/challenges/evolution')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.masteredSkillIds?.length) {
          const merged = Array.from(new Set([...localIds, ...data.masteredSkillIds]));
          setMasteredIds(merged);
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          } catch {}
        }
      })
      .catch(() => {});
  }, []);

  const markSkillMastered = async (stats: { skillId: string; accuracy: number; mistakes: number; totalChars: number }) => {
    const { skillId } = stats;
    setMasteredIds((prev) => {
      if (prev.includes(skillId)) return prev;
      const next = [...prev, skillId];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });

    try {
      const res = await fetch('/api/challenges/evolution', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stats),
      });
      if (res.status === 401) {
        toast.info('Evolution skill mastered locally! Sign in to save this badge to your Profile.');
      } else if (res.ok) {
        const data = await res.json();
        toast.success(
          data.alreadyMastered
            ? `${data.name} verified!`
            : `Unlocked "${data.name}" badge (+${data.xpReward} XP) on your Profile!`
        );
      }
    } catch {}
  };

  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = 'unset';
      return;
    }

    document.body.style.overflow = 'hidden';
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }

    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedSkill) setSelectedSkill(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', onEscape);
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', onEscape);
    };
  }, [isOpen, onClose, selectedSkill]);

  useEffect(() => {
    if (isOpen) {
      window.history.replaceState(null, '', '#evolution');
    } else {
      if (window.location.hash === '#evolution') {
        window.history.replaceState(null, '', window.location.pathname);
      }
    }
  }, [isOpen]);

  if (!mounted) return null;

  const masteredCount = masteredIds.length;
  const ascensionRank =
    masteredCount >= 10
      ? { title: 'True Dragon · Raphael Core', next: 'Maximum Ascension Reached', color: 'text-amber-300', bar: 'from-amber-400 to-fuchsia-400' }
      : masteredCount >= 7
        ? { title: 'True Demon Lord · Harvest Festival', next: `${10 - masteredCount} skills to True Dragon`, color: 'text-fuchsia-300', bar: 'from-fuchsia-400 to-cyan-400' }
        : masteredCount >= 4
          ? { title: 'Demon Lord Seed · Awakening', next: `${7 - masteredCount} skills to True Demon Lord`, color: 'text-indigo-300', bar: 'from-indigo-400 to-purple-400' }
          : masteredCount >= 2
            ? { title: 'Tempest Tactician · Unique Tier', next: `${4 - masteredCount} skills to Demon Lord Seed`, color: 'text-cyan-300', bar: 'from-cyan-400 to-indigo-400' }
            : { title: 'Slime · Basic Vessel', next: `${2 - masteredCount} skills to Tempest Tactician`, color: 'text-emerald-300', bar: 'from-emerald-400 to-cyan-400' };

  const magiculeXp = UNIQUE_SKILLS.filter((s) => masteredIds.includes(s.id)).reduce((sum, s) => sum + s.xpReward, 0);
  const recommendedSkill = UNIQUE_SKILLS.find((s) => !masteredIds.includes(s.id)) ?? UNIQUE_SKILLS[0];

  const overlayContent = (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className={cn("fixed inset-0 z-[200] antialiased", outfit.className)}
        >
          {/* Deep Cinematic Background */}
          <div className="absolute inset-0 bg-[#020202]">
            {/* Animated Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_0%,black,transparent)] opacity-50" />
            {/* Intense Core Glows */}
            <div className="absolute top-[-10%] left-[20%] w-[50vw] h-[50vw] rounded-full bg-indigo-600/10 blur-[150px] mix-blend-screen pointer-events-none" />
            <div className="absolute top-[20%] right-[10%] w-[40vw] h-[40vw] rounded-full bg-fuchsia-600/10 blur-[150px] mix-blend-screen pointer-events-none" />
            {/* CSS Noise Texture */}
            <div className="absolute inset-0 opacity-[0.015] mix-blend-overlay pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.85%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} />
          </div>

          {/* CSS to hide scrollbar */}
          <style dangerouslySetInnerHTML={{__html: `
            .lenis-hide-scrollbar::-webkit-scrollbar { display: none; }
          `}} />

          {/* Scrollable Container */}
          <div 
            ref={scrollContainerRef} 
            data-lenis-prevent="true"
            className="relative z-[1] h-full overflow-y-auto no-scrollbar scroll-smooth"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {/* THIS MUST BE THE ONLY DIRECT CHILD FOR LENIS */}
            <div className="relative mx-auto max-w-6xl w-full pt-8 pb-20 px-6 sm:px-8 lg:px-12 min-h-screen flex flex-col">
              
              {/* Top Bar Navigation */}
              <div className="flex items-center justify-between mb-10">
                <motion.button 
                  onClick={onClose}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                  className="relative z-10 inline-flex items-center gap-3 text-[14px] font-bold text-zinc-400 hover:text-white transition-colors group px-4 py-2 rounded-full hover:bg-white/5"
                >
                  <ArrowRight className="w-5 h-5 rotate-180 transition-transform duration-300 group-hover:-translate-x-2" />
                  Return to Matrix
                </motion.button>
              </div>

              {/* Clean Cinematic Header */}
              <div className="mb-14 flex flex-col items-center text-center">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  transition={{ delay: 0.3, duration: 0.7, ease: "easeOut" }}
                  className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.3em] text-indigo-300 shadow-[0_0_30px_rgba(99,102,241,0.2)]"
                >
                  <Crown className="h-4 w-4 text-indigo-400" />
                  Evolution Realm Active
                </motion.div>
                
                <motion.h2 
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-white/40 mb-6 drop-shadow-[0_0_40px_rgba(255,255,255,0.15)] leading-[1.05]"
                >
                  Unique Skills
                </motion.h2>
                
                <motion.p 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.7 }}
                  className="max-w-2xl text-base sm:text-lg text-zinc-400/80 leading-relaxed font-medium"
                >
                  Unlock legendary abilities and game-changing passives. All skills enforce a strict <span className="text-white font-bold tracking-wide">&ge;97% accuracy</span> anomaly threshold.
                </motion.p>
              </div>

              {/* Rimuru Ascension Tier + Raphael // Great Sage Advisor */}
              <div className="mb-10 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-white/[0.08] bg-[#060912]/90 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-zinc-500">
                      Rimuru Ascension Rank
                    </span>
                    <span className="font-mono text-xs font-bold text-amber-300">
                      {magiculeXp.toLocaleString()} Magicule XP
                    </span>
                  </div>
                  <p className={cn("mt-2 text-lg font-bold tracking-tight", ascensionRank.color)}>
                    {ascensionRank.title}
                  </p>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className={cn("h-full rounded-full bg-gradient-to-r transition-all duration-500", ascensionRank.bar)}
                      style={{ width: `${Math.max(6, (masteredCount / UNIQUE_SKILLS.length) * 100)}%` }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-400">
                    <span>{masteredCount} / {UNIQUE_SKILLS.length} Unique Skills Awakened</span>
                    <span>{ascensionRank.next}</span>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-cyan-500/20 bg-[#050d16]/90 p-5 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-400">
                      <Brain className="h-3.5 w-3.5" />
                      Raphael // Notice
                    </span>
                    <p className="mt-1.5 text-sm font-semibold text-white">
                      {masteredCount >= UNIQUE_SKILLS.length
                        ? 'All Unique Skills assimilated. Re-challenge any skill for pure flow.'
                        : `Recommended next evolution: ${recommendedSkill.name}`}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-zinc-400">
                      {recommendedSkill.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedSkill(recommendedSkill)}
                    className="shrink-0 rounded-full bg-cyan-500 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-slate-950 transition hover:bg-cyan-400"
                  >
                    Analyze &amp; Launch
                  </button>
                </div>
              </div>

              {/* Staggered Skills Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
                {UNIQUE_SKILLS.map((rawSkill, index) => {
                  const skill = {
                    ...rawSkill,
                    progress: masteredIds.includes(rawSkill.id) ? 100 : rawSkill.progress,
                  };
                  return (
                    <motion.div
                      key={skill.id}
                      initial={{ opacity: 0, y: 50, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ 
                        duration: 0.7, 
                        delay: 0.5 + (index * 0.08), 
                        ease: [0.21, 0.47, 0.32, 0.98] 
                      }}
                      className="flex"
                    >
                      <SkillCard skill={skill} onClick={() => setSelectedSkill(skill)} />
                    </motion.div>
                  );
                })}
              </div>

              {/* Bottom Fade Gradient for smooth scroll feeling */}
              <div className="fixed bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#020202] to-transparent pointer-events-none z-10" />
            </div>
          </div>

          <AnimatePresence>
            {selectedSkill && (
              <ExpandedSkillModal 
                skill={selectedSkill} 
                onMastered={markSkillMastered}
                onClose={() => setSelectedSkill(null)} 
              />
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return createPortal(overlayContent, document.body);
}
