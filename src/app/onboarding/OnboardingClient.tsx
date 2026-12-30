"use client";

import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

type Step = {
  title: string;
  description: string;
};

type OnboardingClientProps = {
  steps: Step[];
};

export default function OnboardingClient({ steps }: OnboardingClientProps) {
  const [step, setStep] = useState(0);
  const next = () => setStep((current) => Math.min(current + 1, steps.length - 1));
  const prev = () => setStep((current) => Math.max(current - 1, 0));
  const { title, description } = steps[step];

  return (
    <div
      style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
      className="rounded-2xl border border-white/[0.1] bg-[#060b16] p-7 shadow-2xl"
    >
      <div className="mb-4 flex items-center justify-between font-code text-xs uppercase tracking-widest text-[#4f8dfd]">
        <span>Step {step + 1} of {steps.length}</span>
        <span>{Math.round(((step + 1) / steps.length) * 100)}%</span>
      </div>
      <h1 className="mb-3 text-2xl font-bold text-white">{title}</h1>
      <p className="mb-6 text-sm leading-relaxed text-slate-300">{description}</p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="secondary" onClick={prev} disabled={step === 0}>
          Previous
        </Button>
        {step === steps.length - 1 ? (
          <div className="flex flex-wrap gap-2">
            <Link href="/learn">
              <Button variant="primary">Explore Learning Paths</Button>
            </Link>
            <Link href="/practice">
              <Button variant="secondary">Start Practicing</Button>
            </Link>
          </div>
        ) : (
          <Button variant="primary" onClick={next}>
            Next
          </Button>
        )}
      </div>
    </div>
  );
}
