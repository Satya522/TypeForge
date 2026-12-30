export type NavItemStatus = 'coming' | 'beta';

export type NavItemIconKey =
  | 'paths'
  | 'homerow'
  | 'beginner'
  | 'advanced'
  | 'story'
  | 'custom'
  | 'code'
  | 'ai'
  | 'dictation'
  | 'race'
  | 'leaderboard'
  | 'tournaments'
  | 'achievements'
  | 'challenges'
  | 'premium'
  | 'editor'
  | 'posture'
  | 'languages'
  | 'settings'
  | 'extension'
  | 'ar'
  | 'vr';

export type NavItem = {
  href: string;
  label: string;
  description?: string;
  status?: NavItemStatus;
  iconKey?: NavItemIconKey;
  keycap?: string;
};

export type BrowseColumnData = {
  id: string;
  code: string;
  title: string;
  accent: string;
  links: NavItem[];
};

export const primaryNavLinks: NavItem[] = [
  { href: '/learn', label: 'Learn' },
  { href: '/practice', label: 'Practice' },
  { href: '/map', label: 'Roadmap' },
  { href: '/games', label: 'Games' },
  { href: '/analytics', label: 'Analytics' },
];

export const browseAllSectionsLink: NavItem = {
  href: '/map',
  label: 'Open Roadmap',
};

export const browseColumns: BrowseColumnData[] = [
  {
    id: 'learn',
    code: '01',
    title: 'Learn',
    accent: '#4f8dfd',
    links: [
      { href: '/learn', label: 'Learning Paths', description: 'Structured multi-stage typing curriculum by skill level.', iconKey: 'paths', keycap: 'Q' },
      { href: '/learn?view=home-row', label: 'Home Row', description: 'Lock in finger placement and clean muscle-memory reach.', iconKey: 'homerow', keycap: 'W' },
      { href: '/learn?level=beginner', label: 'Beginner', description: 'Foundational posture, cadence, and zero-guess keystrokes.', iconKey: 'beginner', keycap: 'E' },
      { href: '/learn?level=advanced', label: 'Advanced', description: 'Dense prose, symbols, and sustained high-WPM accuracy.', iconKey: 'advanced', keycap: 'R' },
      { href: '/story-mode', label: 'Story Mode', description: 'Branching narrative sprints shaped by your live pace.', iconKey: 'story', keycap: 'T' },
    ],
  },
  {
    id: 'practice',
    code: '02',
    title: 'Practice',
    accent: '#00d4b8',
    links: [
      { href: '/custom-practice', label: 'Custom Practice', description: 'Paste your own passages and drill targeted weak patterns.', iconKey: 'custom', keycap: 'A' },
      { href: '/code-practice', label: 'Code Practice', description: 'Syntax-heavy TypeScript, JS, and Python rhythm drills.', iconKey: 'code', keycap: 'S' },
      { href: '/ai-practice', label: 'AI Practice', description: 'Generate adaptive challenges tuned to your current drift.', iconKey: 'ai', keycap: 'D' },
      { href: '/dictation', label: 'Dictation', description: 'Train audio recall, punctuation, and spoken-cadence flow.', iconKey: 'dictation', keycap: 'F' },
      { href: '/race', label: 'Live Race', description: 'Compete head-to-head in real-time speed sprint lobbies.', iconKey: 'race', keycap: 'G' },
    ],
  },
  {
    id: 'compete',
    code: '03',
    title: 'Compete',
    accent: '#ffcf4a',
    links: [
      { href: '/leaderboard', label: 'Leaderboard', description: 'Global WPM, accuracy, and consistency rankings.', iconKey: 'leaderboard', keycap: 'Z' },
      { href: '/achievements', label: 'Achievements', description: 'Milestone badges, streak trophies, and mastery unlocks.', iconKey: 'achievements', keycap: 'X' },
      { href: '/achievements?view=challenges', label: 'Challenges', description: 'Focused sprint targets to break speed plateaus.', iconKey: 'challenges', keycap: 'C' },
      { href: '/subscription', label: 'Premium', description: 'Unlock deeper diagnostics, custom modes, and perks.', iconKey: 'premium', keycap: 'V' },
    ],
  },
  {
    id: 'tools',
    code: '04',
    title: 'Tools',
    accent: '#a78bfa',
    links: [
      { href: '/code-editor', label: 'Code Editor', description: 'Write or paste code and launch instant typing sessions.', iconKey: 'editor', keycap: '1' },
      { href: '/posture', label: 'Posture Guide', description: 'Ergonomic wrist, elbow, and eye-line endurance setup.', iconKey: 'posture', keycap: '2' },
      { href: '/languages', label: 'Languages', description: 'Preview multi-language interface scripts and layouts.', status: 'beta', iconKey: 'languages', keycap: '3' },
      { href: '/settings', label: 'Settings', description: 'Customize mechanical sound profiles, fonts, and themes.', iconKey: 'settings', keycap: '4' },
    ],
  },
];

export const upcomingBrowseLinks: NavItem[] = [
  {
    href: '/tournaments',
    label: 'Tournaments',
    description: 'Scheduled multi-round live brackets and seasonal showdowns.',
    status: 'coming',
    iconKey: 'tournaments',
    keycap: 'F1',
  },
  {
    href: '/extension',
    label: 'Extension',
    description: 'Clip any highlighted webpage text into a live typing drill.',
    status: 'coming',
    iconKey: 'extension',
    keycap: 'F2',
  },
  {
    href: '/ar',
    label: 'AR Lab',
    description: 'Experimental WebXR camera keycap overlay for hand tracking.',
    status: 'coming',
    iconKey: 'ar',
    keycap: 'F3',
  },
  {
    href: '/vr-lab',
    label: 'VR Lab',
    description: 'Spatial 3D holographic keyboard concept for VR headsets.',
    status: 'coming',
    iconKey: 'vr',
    keycap: 'F4',
  },
];

export const userNavLinks: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/profile', label: 'Profile' },
];

function normalizeNavPath(href: string) {
  return href.split('?')[0];
}

export function isNavPathActive(pathname: string, href: string) {
  const normalizedHref = normalizeNavPath(href);

  if (normalizedHref === '/') return pathname === '/';
  if (normalizedHref === '/learn' && pathname.startsWith('/lesson/')) return true;
  return pathname === normalizedHref || pathname.startsWith(`${normalizedHref}/`);
}

export function isBrowsePathActive(pathname: string) {
  const primaryPaths = new Set(primaryNavLinks.map((link) => normalizeNavPath(link.href)));
  const browseExclusivePaths = [...browseColumns.flatMap((column) => column.links), ...upcomingBrowseLinks]
    .map((link) => normalizeNavPath(link.href))
    .filter((href) => !primaryPaths.has(href));

  return browseExclusivePaths.some((href) => pathname === href || pathname.startsWith(`${href}/`));
}

export function getCurrentNavLabel(pathname: string) {
  if (pathname === '/') return 'Home';

  const directMatch = [...primaryNavLinks, ...userNavLinks].find((link) => isNavPathActive(pathname, link.href));
  if (directMatch) return directMatch.label;

  const browseMatch = [...browseColumns.flatMap((column) => column.links), ...upcomingBrowseLinks]
    .find((link) => isNavPathActive(pathname, link.href));

  if (browseMatch) return browseMatch.label;

  return 'Home';
}
