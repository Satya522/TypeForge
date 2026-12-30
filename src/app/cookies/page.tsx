import LegalLayout, { LegalSection, LegalSummaryItem } from '@/components/LegalLayout';

export const metadata = {
  title: 'Cookie Policy',
  description: 'Breakdown of essential authentication cookies and local browser storage used by TypeForge.',
};

const SUMMARY: LegalSummaryItem[] = [
  {
    label: 'Ad & Retargeting',
    value: '0 Advertising Cookies',
    note: 'No third-party ad networks, behavioral pixels, or cross-site tracking scripts.',
  },
  {
    label: 'Authentication',
    value: 'HTTP-Only Session',
    note: 'Strictly functional cookies managed by NextAuth to keep your login secure.',
  },
  {
    label: 'Preferences',
    value: 'Local Browser Storage',
    note: 'Mechanical audio toggles, fonts, and themes stay locally on your device.',
  },
];

const METADATA = [
  { label: 'Third-Party Ads', value: 'None' },
  { label: 'Auth Cookies', value: 'Strict / Essential' },
  { label: 'Local Storage', value: 'Theme & Sound' },
];

export default function CookiesPage() {
  const sections: LegalSection[] = [
    {
      title: '1. Why Cookies Exist Here',
      content: (
        <>
          <p>
            A browser cookie is a small key-value record stored on your device when you visit a site. On TypeForge, cookies and local storage serve strictly functional purposes—keeping your login session authenticated and remembering your workspace preferences.
          </p>
        </>
      ),
    },
    {
      title: '2. Cookie & Storage Inventory',
      content: (
        <>
          <p>Below is the exact set of browser storage mechanisms TypeForge relies on:</p>
          <div className="mt-3 overflow-x-auto rounded-lg border border-white/[0.08] bg-white/[0.015]">
            <table className="w-full min-w-[460px] text-left text-xs sm:text-sm">
              <thead
                className="border-b border-white/[0.08] text-[11px] uppercase tracking-wider text-slate-400"
                style={{ fontFamily: 'var(--font-code), "JetBrains Mono", monospace' }}
              >
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Category</th>
                  <th className="px-4 py-2.5 font-semibold">Storage</th>
                  <th className="px-4 py-2.5 font-semibold">Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-slate-400">
                <tr>
                  <td className="px-4 py-3 font-medium text-white">Session Auth</td>
                  <td className="px-4 py-3 font-mono text-xs text-[#00d4b8]">HTTP-Only Cookie</td>
                  <td className="px-4 py-3">Maintains signed-in NextAuth state across page reloads.</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-white">CSRF Protection</td>
                  <td className="px-4 py-3 font-mono text-xs text-[#00d4b8]">SameSite Cookie</td>
                  <td className="px-4 py-3">Prevents cross-site request forgery during sign-in and account actions.</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-white">UI &amp; Audio</td>
                  <td className="px-4 py-3 font-mono text-xs text-[#6fa7ff]">localStorage</td>
                  <td className="px-4 py-3">Saves sound profile, theme accent, and terminal font preferences locally.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      ),
    },
    {
      title: '3. What We Refuse to Use',
      content: (
        <>
          <p>
            TypeForge does not embed programmatic ad exchanges, cross-domain fingerprinting scripts, or data-broker retargeting pixels. Your typing cadence and session history stay inside TypeForge.
          </p>
        </>
      ),
    },
    {
      title: '4. Managing Browser Cookies',
      content: (
        <>
          <p>
            Because authentication and CSRF cookies are strictly required for signing in and saving progress, they cannot be selectively disabled inside the app without signing out. You can inspect, clear, or block cookies anytime in your browser&apos;s privacy settings—doing so will simply log you out and reset local sound/theme choices.
          </p>
        </>
      ),
    },
  ];

  return (
    <LegalLayout
      docSlug="cookies"
      title="Cookie Policy"
      subtitle="Only essential session and local preference storage—zero ad tracking or third-party bloat."
      lastUpdated="December 31, 2026"
      summary={SUMMARY}
      metadata={METADATA}
      sections={sections}
    />
  );
}
