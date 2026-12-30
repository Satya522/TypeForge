"use client";

import Footer from '@/components/Footer';

export default function PosturePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#02050b] text-slate-100">
      <main className="mx-auto w-full max-w-4xl flex-1 px-6 pb-16 pt-28 space-y-8">
      <div className="space-y-3">
        <span className="inline-flex items-center rounded-full border border-[#6fa7ff]/30 bg-[#08142a]/85 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#b7d5ff]">
          Ergonomics Guide
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Ergonomics &amp; Posture
        </h1>
        <p className="max-w-prose text-slate-300 leading-relaxed">
          Proper typing posture is essential for preventing strain and building effortless long-session endurance. Follow these core checkpoints before every sprint.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-white/[0.1] bg-[#070c17] p-6 shadow-[0_18px_48px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-[0.16em] text-[#6fa7ff]">
            Core Checkpoints
          </h2>
          <ul className="space-y-3 text-sm leading-6 text-slate-300">
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2dd4bf]" />
              <span>Keep your back straight, spine supported, and shoulders relaxed.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6fa7ff]" />
              <span>Position your elbows near a comfortable 90°–100° angle close to your sides.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#a78bfa]" />
              <span>Float or align wrists neutrally with your forearms, avoiding upward extension.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ffcf4a]" />
              <span>Adjust chair height so both feet rest flat on the floor (or footrest).</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2dd4bf]" />
              <span>Align the top third of your display with eye level to keep your neck neutral.</span>
            </li>
          </ul>
        </div>

        {/* Crisp self-contained SVG ergonomic diagram (no external broken image) */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.1] bg-[linear-gradient(160deg,rgba(14,22,38,0.95),rgba(4,8,16,0.98))] p-6 shadow-[0_18px_48px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
              Neutral Desk Geometry
            </span>
            <span className="rounded-full border border-[#2dd4bf]/30 bg-[#2dd4bf]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#5eead4]">
              90° · 90° · 90°
            </span>
          </div>

          <svg
            viewBox="0 0 360 220"
            className="w-full h-auto"
            role="img"
            aria-label="Proper typing posture ergonomic diagram showing eye level screen, 90 degree elbow angle, neutral wrists, and flat feet"
          >
            <defs>
              <linearGradient id="postureDesk" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#334155" />
              </linearGradient>
            </defs>

            {/* Floor */}
            <line x1="20" y1="202" x2="340" y2="202" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" />

            {/* Desk & Monitor */}
            <rect x="200" y="122" width="125" height="7" rx="3" fill="url(#postureDesk)" />
            <line x1="300" y1="129" x2="300" y2="202" stroke="#334155" strokeWidth="4" />
            <rect x="278" y="54" width="8" height="58" rx="3" fill="#4f8dfd" />
            <line x1="282" y1="112" x2="282" y2="122" stroke="#64748b" strokeWidth="4" />
            <line x1="268" y1="122" x2="296" y2="122" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />

            {/* Keyboard */}
            <rect x="214" y="117" width="38" height="5" rx="2" fill="#2dd4bf" />

            {/* Chair */}
            <path d="M 76 80 L 76 150 L 142 150" fill="none" stroke="#475569" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="108" y1="150" x2="108" y2="196" stroke="#475569" strokeWidth="4" />
            <line x1="88" y1="198" x2="128" y2="198" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />

            {/* Typist Silhouette */}
            <circle cx="112" cy="54" r="14" fill="none" stroke="#e2e8f0" strokeWidth="3" />
            {/* Eye-level sightline */}
            <line x1="128" y1="54" x2="274" y2="62" stroke="#6fa7ff" strokeWidth="1.2" strokeDasharray="4 4" />
            {/* Spine */}
            <path d="M 106 70 Q 100 105 110 138" fill="none" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
            {/* Arm 90 deg */}
            <path d="M 110 82 L 122 117 L 212 117" fill="none" stroke="#2dd4bf" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            {/* Legs 90 deg */}
            <path d="M 110 138 L 166 142 L 166 196 L 182 199" fill="none" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />

            {/* Angle Callouts */}
            <text x="172" y="48" fill="#9fcbff" fontSize="9.5" fontWeight="700">Eye-level gaze</text>
            <text x="128" y="109" fill="#5eead4" fontSize="9.5" fontWeight="700">90°–100°</text>
            <text x="192" y="192" fill="#fde68a" fontSize="9.5" fontWeight="700">Flat feet</text>
          </svg>
        </div>
      </div>
      </main>
      <Footer />
    </div>
  );
}
