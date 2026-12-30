import LegalLayout, { LegalSection, LegalSummaryItem } from '@/components/LegalLayout';

export const metadata = {
  title: 'Terms of Service',
  description: 'Platform rules, fair-play standards, intellectual property, and service terms for TypeForge.',
};

const SUMMARY: LegalSummaryItem[] = [
  {
    label: 'Fair Play',
    value: 'Human Keystrokes Only',
    note: 'Bots, macros, and automated score injection result in immediate leaderboard removal.',
  },
  {
    label: 'Conduct',
    value: 'Zero Harassment',
    note: 'Keep public handles, bios, and live sprint lobbies respectful for everyone.',
  },
  {
    label: 'Service Basis',
    value: 'Provided "As Is"',
    note: 'Continuously improved software with transparent account ownership.',
  },
];

const METADATA = [
  { label: 'Applies To', value: 'All Users & Guests' },
  { label: 'Leaderboards', value: 'Anti-Cheat Enforced' },
  { label: 'Contact', value: 'support@typeforge.com' },
];

export default function TermsPage() {
  const sections: LegalSection[] = [
    {
      title: '1. Acceptance of Terms',
      content: (
        <>
          <p>
            By accessing or using TypeForge—including typing drills, curriculum modules, live races, arcade modes, and analytics dashboards—you agree to be bound by these Terms of Service. If you do not agree with these terms, please discontinue use of the platform.
          </p>
        </>
      ),
    },
    {
      title: '2. Account Responsibility',
      content: (
        <>
          <p>
            You are responsible for safeguarding the Google, GitHub, or email credentials used to access your TypeForge account, as well as all activity recorded under your session. Notify us promptly if you suspect unauthorized access.
          </p>
        </>
      ),
    },
    {
      title: '3. Acceptable Use & Fair Play',
      content: (
        <>
          <p>TypeForge is designed to reward genuine muscle memory and engineering precision. You agree not to:</p>
          <div className="mt-3 divide-y divide-white/[0.06] rounded-lg border border-white/[0.08] bg-white/[0.015]">
            <div className="grid grid-cols-1 gap-1 p-3.5 sm:grid-cols-[150px_1fr] sm:gap-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">No Automation</div>
              <div className="text-sm text-slate-400">
                Use macros, browser scripts, auto-typers, or forged API payloads to inflate WPM, accuracy, XP, or Evolution badges.
              </div>
            </div>
            <div className="grid grid-cols-1 gap-1 p-3.5 sm:grid-cols-[150px_1fr] sm:gap-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">Respectful Profiles</div>
              <div className="text-sm text-slate-400">
                Use offensive handles, impersonate other developers, or engage in harassment across public profiles or sprint lobbies.
              </div>
            </div>
            <div className="grid grid-cols-1 gap-1 p-3.5 sm:grid-cols-[150px_1fr] sm:gap-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">System Integrity</div>
              <div className="text-sm text-slate-400">
                Probe, scrape at abusive rates, overload endpoints, or attempt unauthorized access to TypeForge infrastructure or databases.
              </div>
            </div>
          </div>
        </>
      ),
    },
    {
      title: '4. Intellectual Property',
      content: (
        <>
          <p>
            All TypeForge branding, visual interfaces, interactive canvas games, lesson curricula, keyboard heatmaps, and underlying source code remain the intellectual property of TypeForge unless covered by an explicit open-source notice. You may not copy, resell, or redistribute platform assets without permission.
          </p>
        </>
      ),
    },
    {
      title: '5. Suspension & Termination',
      content: (
        <>
          <p>
            We reserve the right to invalidate leaderboard scores, restrict multiplayer access, or suspend accounts that violate fair-play standards, attempt API tampering, or abuse community spaces. You may also delete your own account at any time.
          </p>
        </>
      ),
    },
    {
      title: '6. Disclaimers & Liability',
      content: (
        <>
          <p>
            TypeForge is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of uninterrupted uptime. To the maximum extent permitted by law, TypeForge is not liable for indirect, incidental, or consequential damages resulting from platform downtime or data loss.
          </p>
        </>
      ),
    },
  ];

  return (
    <LegalLayout
      docSlug="terms"
      title="Terms of Service"
      subtitle="Clear rules built for real typists: zero bots, fair leaderboards, and mutual respect."
      lastUpdated="December 31, 2026"
      summary={SUMMARY}
      metadata={METADATA}
      sections={sections}
    />
  );
}
