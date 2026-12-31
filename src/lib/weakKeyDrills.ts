import type { TypingTelemetryPayload } from '@/lib/typingTelemetry';

export interface WeakKeyCandidate {
  key: string;
  misses: number;
  hits: number;
  avgPauseMs: number;
  score: number;
}

const KEY_WORD_BANK: Record<string, string[]> = {
  a: ['alpha', 'adapt', 'area', 'canvas', 'data', 'array'],
  b: ['orbit', 'build', 'branch', 'blob', 'amber', 'stable'],
  c: ['clean', 'cache', 'click', 'code', 'cubic', 'trace'],
  d: ['draft', 'drift', 'dark', 'edge', 'grid', 'index'],
  e: ['elite', 'enter', 'edge', 'event', 'reset', 'speed'],
  f: ['forge', 'focus', 'flash', 'flow', 'frame', 'shift'],
  g: ['graph', 'glide', 'glow', 'logic', 'stage', 'digit'],
  h: ['hash', 'hyper', 'light', 'rhythm', 'sharp', 'shift'],
  i: ['input', 'index', 'logic', 'matrix', 'pixel', 'sprint'],
  j: ['jump', 'object', 'json', 'major', 'reject', 'project'],
  k: ['key', 'stack', 'track', 'spark', 'lock', 'link'],
  l: ['layer', 'loop', 'pulse', 'level', 'local', 'skill'],
  m: ['mode', 'matrix', 'metric', 'stream', 'tempo', 'frame'],
  n: ['neon', 'node', 'nexus', 'chain', 'clean', 'pattern'],
  o: ['orbit', 'object', 'focus', 'loop', 'motion', 'promo'],
  p: ['pixel', 'pulse', 'path', 'prompt', 'speed', 'parse'],
  q: ['quick', 'query', 'quote', 'queue', 'equal', 'quartz'],
  r: ['route', 'react', 'relay', 'render', 'rhythm', 'sprint'],
  s: ['speed', 'stack', 'state', 'stream', 'syntax', 'signal'],
  t: ['trace', 'type', 'target', 'tempo', 'track', 'sprint'],
  u: ['pulse', 'queue', 'route', 'query', 'build', 'cursor'],
  v: ['vault', 'vector', 'vivid', 'value', 'verify', 'hover'],
  w: ['warp', 'write', 'worker', 'window', 'wave', 'swift'],
  x: ['exact', 'pixel', 'next', 'syntax', 'matrix', 'export'],
  y: ['type', 'style', 'async', 'relay', 'syntax', 'verify'],
  z: ['zero', 'zone', 'quartz', 'puzzle', 'freeze', 'blaze'],
  ';': ['ok;', 'run;', 'id;', 'let a = 1;', 'return true;', 'break;'],
  ',': ['first, next,', 'map, filter,', 'clean, fast,', 'left, right,'],
  '.': ['app.ts', 'v2.4.1', 'index.tsx', 'node.js', 'next.config'],
  '/': ['src/app', '/api/auth', '/practice/words', 'bin/sh'],
  '-': ['quick-start', 'zero-lag', 'high-speed', 'non-blocking'],
  '{': ['{ id }', '{ ok: true }', '{ data }', 'if (ok) { run(); }'],
  '}': ['{ id }', '{ ok: true }', '{ data }', 'if (ok) { run(); }'],
  '[': ['items[0]', 'arr[idx]', 'grid[2]', 'keys[i]'],
  ']': ['items[0]', 'arr[idx]', 'grid[2]', 'keys[i]'],
  '0': ['10', '20', '300', '4096', '100'],
  '1': ['12', '101', '15s', 'v1.4', '192'],
  '2': ['2026', '24ms', '2x', '522', 'v2.0'],
  '3': ['30s', '360', '3x', 'port 3000'],
  '4': ['404', '42ms', '5432', 'x64'],
  '5': ['95%', '50ms', '5m', '15s'],
  '6': ['60s', '6543', '16ms', 'v6'],
  '7': ['97%', '720', '24/7', '755'],
  '8': ['8080', '88%', 'v8', '844'],
  '9': ['99%', '95%', '19ms', '900'],
};

const DEFAULT_FALLBACK_KEYS = ['x', 'q', 'z', 'p', ';'];

export function normalizeFocusKeys(rawKeys: string[]): string[] {
  const cleaned = rawKeys
    .map((k) => k.trim().toLowerCase())
    .filter((k) => k.length === 1 && KEY_WORD_BANK[k]);
  return Array.from(new Set(cleaned)).slice(0, 6);
}

export function extractTopWeakKeysFromTelemetry(
  payloads: Array<TypingTelemetryPayload | null | undefined>,
  limit = 5
): WeakKeyCandidate[] {
  const agg = new Map<
    string,
    { misses: number; hits: number; weightedPause: number; samples: number }
  >();

  for (const payload of payloads) {
    if (!payload?.keyStats) continue;
    for (const [rawKey, stat] of Object.entries(payload.keyStats)) {
      const key = rawKey.toLowerCase();
      if (key.length !== 1 || !KEY_WORD_BANK[key]) continue;
      const existing = agg.get(key) ?? {
        misses: 0,
        hits: 0,
        weightedPause: 0,
        samples: 0,
      };
      const weight = Math.max(1, stat.hits + stat.misses);
      existing.misses += stat.misses;
      existing.hits += stat.hits;
      existing.weightedPause += (stat.avgPauseMs || 0) * weight;
      existing.samples += weight;
      agg.set(key, existing);
    }
  }

  return Array.from(agg.entries())
    .map(([key, item]) => {
      const avgPauseMs = Math.round(item.weightedPause / Math.max(1, item.samples));
      const missRate = item.misses / Math.max(1, item.hits + item.misses);
      const score = Math.round(item.misses * 140 + missRate * 400 + Math.max(0, avgPauseMs - 200));
      return {
        key,
        misses: item.misses,
        hits: item.hits,
        avgPauseMs,
        score,
      };
    })
    .filter((item) => item.misses > 0 || item.avgPauseMs > 260)
    .sort((a, b) => b.score - a.score || b.misses - a.misses)
    .slice(0, limit);
}

export function generateWeakKeyRecoveryDrill(rawKeys: string[], seedOffset = 0): {
  keys: string[];
  drillText: string;
} {
  const normalized = normalizeFocusKeys(rawKeys);
  const keys = normalized.length > 0 ? normalized : DEFAULT_FALLBACK_KEYS;

  // Stage 1: Light finger isolation warmups
  const alphaAnchors = ['f', 'j', 'd', 'k'];
  const warmupTokens = keys.map((k, i) => {
    const anchor = alphaAnchors[(i + seedOffset) % alphaAnchors.length];
    return `${k}${k} ${anchor}${k} ${k}${anchor}`;
  });

  // Stage 2: Curated real words & symbol clusters targeting each key
  const selectedWords: string[] = [];
  for (let i = 0; i < 14; i++) {
    const targetKey = keys[(i + seedOffset) % keys.length];
    const bank = KEY_WORD_BANK[targetKey] || KEY_WORD_BANK.x;
    const candidate = bank[(Math.floor(i / keys.length) + seedOffset + i) % bank.length];
    selectedWords.push(candidate);
  }

  // Stage 3: Rotating connecting cadence phrases
  const closingPhrases = [
    'Clean accuracy repairs weak finger travel and builds steady flow.',
    'Calm posture and deliberate strokes eliminate stubborn repeat errors.',
    'Trust finger return paths over rushed bursts during dense patterns.',
    'Lock every transition cleanly before pushing your overall pace.',
    'Even cadence across awkward bigrams turns weak keys into strengths.',
    'Relaxed wrists and crisp releases carry precision through fast sprints.',
  ];
  const closingPhrase = closingPhrases[Math.abs(seedOffset) % closingPhrases.length];

  const drillText = [
    warmupTokens.join(' '),
    selectedWords.join(' '),
    closingPhrase,
  ].join(' ');

  return { keys, drillText };
}
