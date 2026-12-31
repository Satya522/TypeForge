import { NextRequest, NextResponse } from 'next/server';
import { getServerAuthSession } from '@/lib/auth';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/request-security';
import { pickNextNonRepeating } from '@/lib/textPool';

const passages: Record<string, string[]> = {
  'sci-fi': [
    'Beyond the last star lies an uncharted expanse where ancient beacons still pulse through the dark. Your fingers glide across the helm as you route thruster telemetry past drifting asteroid fields.',
    'The neural autopilot held steady while telemetry streamed from deep orbit. Calibrate your console keystrokes before initiating the next warp transition cleanly.',
    'Cryo bays hummed beneath the titanium hull as the navigation array decoded faint pulsar signals. Every precise command kept the trajectory locked through the nebula.',
    'Orbiting a binary dwarf star required split-second manual overrides from the bridge. Calm cadence turned chaotic sensor noise into reliable orbital paths.',
    'Solar sails unfurled against the silent edge of the outer rim, catching charged particles from distant storms while the crew verified shield integrity.',
    'Deep-space relays echoed delayed transmissions across three light-years, reminding engineers that clean packet syntax saves critical mission cycles.',
  ],
  finance: [
    'Markets shift rapidly as macro indicators reshape global capital flows. Crafting a resilient portfolio requires patience, discipline, and clean analytical reporting.',
    'Interest rates may fluctuate across cycles, yet steady compounding rewards patient conviction. Keep each keystroke deliberate while drafting quarterly risk notes.',
    'Liquidity metrics and yield curves reveal early stress long before headlines catch up. Careful spreadsheet modeling depends on crisp numerical entry.',
    'Diversification balances sector drawdowns without sacrificing long-term growth potential. Structured execution beats reactive trading every single quarter.',
    'Transparent balance sheets allow analysts to compare free cash flow across competing software platforms with clear objectivity and zero guesswork.',
    'Automated treasury ledgers reconcile cross-border settlements within seconds when validation schemas and audit logs stay clean and consistent.',
  ],
  cooking: [
    'A pinch of sea salt, cracked black pepper, and fresh rosemary elevate simple roasted vegetables into a warm, balanced centerpiece on any table.',
    'From folding sourdough hydration dough to simmering slow tomato sauces, cooking rewards sharp timing, sensory focus, and steady knife rhythm.',
    'Toasting whole cumin and coriander seeds over gentle heat releases bright aromatics right before the broth hits the heavy cast-iron pan.',
    'Caramelizing onions properly takes patience over low flame until golden sweetness replaces sharp bite without scorching the pan.',
    'Whipped egg whites hold glossy peaks only when sugar folds in gradually, turning simple pantry staples into crisp meringue shells.',
    'Balancing bright citrus acid against rich olive oil finishes grilled seafood cleanly while keeping every herb vibrant on the plate.',
  ],
  technology: [
    'Modern compilers transform declarative source code into tightly optimized machine instructions within milliseconds when syntax remains clean and typed.',
    'Low-latency databases and edge caches reward engineers who verify schemas, minimize payload bloat, and keep hot paths free of unnecessary locks.',
    'Distributed telemetry helps backend teams trace subtle tail-latency spikes across microservices long before end users notice degraded response times.',
    'Strong type inference catches entire classes of runtime regressions right inside your editor while keeping refactoring fast and predictable.',
    'Clean keyboard shortcuts let developers navigate files, edit blocks, and execute tests without ever breaking mental flow for mouse hunting.',
    'WebSocket streams and binary canvas buffers render silky sixty-frame dashboards directly inside the browser with minimal garbage collection pressure.',
  ],
  fantasy: [
    'Silver wyverns circled obsidian spires as guild scribes transcribed glowing wards onto weathered parchment beneath storm-lit clouds.',
    'Deep within the emerald canopy, an ancient stone archway hummed whenever a traveler traced the exact triad of runic consonants without hesitation.',
    'Forged in volcanic starlight, the sapphire blade resonated only with wardens whose hands remained steady even as shadow hounds closed the bridge.',
    'Lanterns drifted across the sunken canal while alchemists measured crystalline dust to awaken the dormant clockwork astrolabe.',
    'High in the frost citadel, apprentices memorized forgotten storm chants line by line so the barrier runes held through winter.',
    'Through winding canyon switchbacks, the courier carried sealed dispatches past watchtowers glowing softly against the purple dusk.',
  ],
};

export async function GET(req: NextRequest) {
  try {
    const session = await getServerAuthSession();
    const ip = getClientIp(req);
    const rateLimit = checkRateLimit(`ai-gen:${session?.user?.id ?? 'guest'}:${ip}`, 30, 60_000);
    if (!rateLimit.ok) {
      return NextResponse.json({ error: 'Too many requests. Please wait.' }, { status: 429 });
    }

    const url = new URL(req.url);
    const categoryParam = url.searchParams.get('category') || 'sci-fi';
    const previousText = url.searchParams.get('prev') || null;
    const key = categoryParam
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u2010-\u2015]/g, '-')
      .replace(/\s+/g, '');
    const list = passages[key] || passages['sci-fi'];
    const nextText = pickNextNonRepeating(list, previousText);

    return NextResponse.json({ text: nextText, category: key });
  } catch (error) {
    console.error('[AI Generate] Error:', error);
    return NextResponse.json({ error: 'Failed to generate content' }, { status: 500 });
  }
}
