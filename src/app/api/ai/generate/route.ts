import { NextRequest, NextResponse } from 'next/server';
import { getServerAuthSession } from '@/lib/auth';
import { checkRateLimit } from '@/lib/rate-limit';
import { getClientIp } from '@/lib/request-security';

const passages: Record<string, string[]> = {
  'sci-fi': [
    'Beyond the last star lies an uncharted expanse where ancient civilizations once thrived. Your fingers dance across the console as you navigate the ship through nebulae and asteroid fields.',
    'The neural autopilot held steady while telemetry streamed from deep orbit. Calibrate your console keystrokes before initiating the next warp transition.',
  ],
  finance: [
    'Markets fluctuate as new policies shape global trade. Crafting a balanced portfolio requires diligence, patience, and the ability to type long reports without error.',
    'Interest rates can rise and fall, but compound growth rewards consistency. Practise typing these financial principles to prepare for your next analysis.',
  ],
  cooking: [
    'A sprinkle of salt, a dash of pepper, and a touch of thyme transform simple ingredients into culinary masterpieces. Stir the pot gently and practise your typing along the way.',
    'From baking bread to simmering sauces, cooking teaches precision and timing. Chop, saute, and type your way through this warm kitchen paragraph.',
  ],
  technology: [
    'Artificial intelligence continues to evolve, powering everything from smart assistants to developer workflows. Typing fluency helps engineers stay in deep flow.',
    'Low-latency compilers and distributed databases reward clean keystrokes. Programmers hone their craft every day by typing syntax with minimal hesitation.',
  ],
  fantasy: [
    'Dragons soar above misty mountains as knights embark on quests of bravery. Enchantments, swords, and spells fill this realm of imagination.',
    'In the heart of the ancient forest, a hidden archway leads to worlds unknown. Only those who type these runes with precision may pass.',
  ],
};

export async function GET(req: NextRequest) {
  try {
    const session = await getServerAuthSession();
    const ip = getClientIp(req);
    const rateLimit = checkRateLimit(`ai-gen:${session?.user?.id ?? 'guest'}:${ip}`, 15, 60_000);
    if (!rateLimit.ok) {
      return NextResponse.json({ error: 'Too many requests. Please wait.' }, { status: 429 });
    }

    const url = new URL(req.url);
    const categoryParam = url.searchParams.get('category') || 'sci-fi';
    const key = categoryParam
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u2010-\u2015]/g, '-')
      .replace(/\s+/g, '');
    const list = passages[key] || passages['sci-fi'];
    const index = Math.floor(Math.random() * list.length);

    return NextResponse.json({ text: list[index] });
  } catch (error) {
    console.error('[AI Generate] Error:', error);
    return NextResponse.json({ error: 'Failed to generate content' }, { status: 500 });
  }
}
