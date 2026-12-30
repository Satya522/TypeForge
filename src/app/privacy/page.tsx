import Link from 'next/link';
import LegalLayout, { LegalSection, LegalSummaryItem } from '@/components/LegalLayout';

export const metadata = {
  title: 'Privacy Policy',
  description: 'Plain-English summary of how TypeForge collects, secures, and protects your account and typing metrics.',
};

const SUMMARY: LegalSummaryItem[] = [
  {
    label: 'Data Selling',
    value: 'Never Sold',
    note: 'Your profile, keystroke timing, and email are never sold to advertisers or brokers.',
  },
  {
    label: 'Auth & Storage',
    value: 'NextAuth + Supabase',
    note: 'Encrypted PostgreSQL storage with hashed credentials and scoped OAuth tokens.',
  },
  {
    label: 'Your Control',
    value: 'Export or Wipe Anytime',
    note: 'Download your analytics or permanently delete your account from Settings.',
  },
];

const METADATA = [
  { label: 'Scope', value: 'Web App & API' },
  { label: 'Database', value: 'Supabase Postgres' },
  { label: 'OAuth', value: 'Google & GitHub' },
  { label: 'Ad Trackers', value: 'None' },
];

export default function PrivacyPolicyPage() {
  const sections: LegalSection[] = [
    {
      title: '1. The Bottom Line',
      content: (
        <>
          <p>
            TypeForge is built for focused skill mastery, not surveillance. We collect only the minimum account and telemetry data needed to calculate WPM, build weak-key diagnostics, power multiplayer leaderboards, and keep your account secure. We never sell or rent personal information to third parties.
          </p>
        </>
      ),
    },
    {
      title: '2. Information We Collect',
      content: (
        <>
          <p>Depending on how you use TypeForge, we process three categories of data:</p>
          <div className="mt-3 divide-y divide-white/[0.06] rounded-lg border border-white/[0.08] bg-white/[0.015]">
            <div className="grid grid-cols-1 gap-1 p-3.5 sm:grid-cols-[150px_1fr] sm:gap-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">Account Data</div>
              <div className="text-sm text-slate-400">
                Email address, display name, username/handle, and profile avatar provided via Email registration, Google OAuth, or GitHub OAuth. Credential passwords are stored using cryptographic hashing—never in plain text.
              </div>
            </div>
            <div className="grid grid-cols-1 gap-1 p-3.5 sm:grid-cols-[150px_1fr] sm:gap-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">Typing Metrics</div>
              <div className="text-sm text-slate-400">
                Speed (WPM), accuracy, error-key heatmaps, curriculum lesson progress, Evolution badge milestones, and arcade scores across practice modes and games.
              </div>
            </div>
            <div className="grid grid-cols-1 gap-1 p-3.5 sm:grid-cols-[150px_1fr] sm:gap-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">Runtime Logs</div>
              <div className="text-sm text-slate-400">
                Standard request metadata (browser type, platform hint, IP address, and error traces) used strictly for security, anti-cheat verification, and latency debugging.
              </div>
            </div>
          </div>
        </>
      ),
    },
    {
      title: '3. How We Use Your Data',
      content: (
        <>
          <p>Every stored record serves a direct product capability:</p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li><strong>Personalized Training:</strong> Computing weak-key drills, accuracy unlock thresholds, and longitudinal speed charts on <Link href="/analytics">Analytics</Link>.</li>
            <li><strong>Progression &amp; Competition:</strong> Persisting lesson stars, Evolution badges, and verified scores on public leaderboards.</li>
            <li><strong>Platform Reliability:</strong> Detecting automated bot submissions, diagnosing API errors, and keeping session authentication intact.</li>
          </ul>
        </>
      ),
    },
    {
      title: '4. Infrastructure & Security',
      content: (
        <>
          <p>
            Application data is stored in PostgreSQL databases managed by Supabase over encrypted TLS connections, and authentication sessions are handled by NextAuth using signed HTTP-only tokens.
          </p>
          <p>
            We apply strict route-level session validation before mutating user metrics or profile settings. While no internet-connected system can guarantee absolute immunity against every threat, we continuously audit access rules and minimize stored personal data.
          </p>
        </>
      ),
    },
    {
      title: '5. Your Rights & Controls',
      content: (
        <>
          <p>You retain full ownership over your typing history and profile:</p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li><strong>Data Portability:</strong> Export your recorded typing metrics and session summaries directly via the analytics export tools or support request.</li>
            <li><strong>Account &amp; Data Deletion:</strong> Update profile details or delete your account from <Link href="/settings">Settings</Link>. Account deletion permanently removes associated metrics and cannot be undone.</li>
          </ul>
        </>
      ),
    },
    {
      title: '6. Policy Updates',
      content: (
        <>
          <p>
            As TypeForge introduces new training modes, diagnostics, or multiplayer features, we may revise this policy to reflect updated data flows. Material updates will be reflected by the revision date at the top of this page and announced inside the platform when significant.
          </p>
        </>
      ),
    },
  ];

  return (
    <LegalLayout
      docSlug="privacy"
      title="Privacy Policy"
      subtitle="Plain English. Zero tracking gimmicks. Only what is required to run your typing workspace."
      lastUpdated="December 31, 2026"
      summary={SUMMARY}
      metadata={METADATA}
      sections={sections}
    />
  );
}
