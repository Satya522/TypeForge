import { PrismaClient, Difficulty, ContentType, PreferredDuration } from '@prisma/client';

const prisma = new PrismaClient();

const LESSON_CURRICULUM = [
  {
    id: 'lp_beginner',
    title: 'Beginner',
    slug: 'beginner',
    order: 1,
    difficulty: Difficulty.EASY,
    description: 'Build clean 10-finger muscle memory across home, top, and bottom rows with balanced Shift habits.',
    lessons: [
      {
        id: 'les_homerow',
        slug: 'home-row-basics',
        title: 'Home Row: Index & Middle',
        order: 1,
        difficulty: Difficulty.EASY,
        estimatedTime: 90,
        targetKeys: 'f j d k',
        targetFingers: 'Left & Right Index + Middle',
        instructions: 'Rest fingertips lightly on F, D, J, K. Strike and return cleanly without looking down.',
        xpReward: 50,
        blocks: [
          { id: 'lcb_b1_1', type: ContentType.WORDS, content: 'ff jj dd kk ff jj dd kk df jk fd kj dfdf jkjk' },
          { id: 'lcb_b1_2', type: ContentType.WORDS, content: 'fjdk dkf jfkd kdjf fff jjj ddd kkk fk jd kd jf' },
          { id: 'lcb_b1_3', type: ContentType.WORDS, content: 'dusk dad fad kid did fed jdk fdk jdk fdk' },
        ],
      },
      {
        id: 'les_homerow_pinky',
        slug: 'home-row-pinkies',
        title: 'Home Row: Ring, Pinky & Anchors',
        order: 2,
        difficulty: Difficulty.EASY,
        estimatedTime: 120,
        targetKeys: 'a s d f g h j k l ;',
        targetFingers: 'All Home Row Fingers',
        instructions: 'Keep elbows relaxed and pivot index fingers briefly inward for G and H.',
        xpReward: 60,
        blocks: [
          { id: 'lcb_b2_1', type: ContentType.WORDS, content: 'aa ss ll ;; gg hh as df jk l; gf hj sa ld ;a' },
          { id: 'lcb_b2_2', type: ContentType.WORDS, content: 'ask sad lad fall glass salad half dash flash flag' },
          { id: 'lcb_b2_3', type: ContentType.SENTENCE, content: 'half a glass fell; glad lads dash past a dark hall;' },
        ],
      },
      {
        id: 'les_toprow',
        slug: 'top-row-introduction',
        title: 'Top Row: Upper Reaches',
        order: 3,
        difficulty: Difficulty.EASY,
        estimatedTime: 120,
        targetKeys: 'q w e r t y u i o p',
        targetFingers: 'Upper Finger Extensions',
        instructions: 'Reach up with one finger at a time while keeping non-striking fingers anchored on home row.',
        xpReward: 75,
        blocks: [
          { id: 'lcb_b3_1', type: ContentType.WORDS, content: 'qq ww ee rr tt yy uu ii oo pp qw er ty ui op' },
          { id: 'lcb_b3_2', type: ContentType.WORDS, content: 'tree root quiet router write query tower power poet true' },
          { id: 'lcb_b3_3', type: ContentType.SENTENCE, content: 'quiet writers report rapid output while trying to type well.' },
        ],
      },
      {
        id: 'les_bottomrow_beg',
        slug: 'bottom-row-reach',
        title: 'Bottom Row: Lower Flex',
        order: 4,
        difficulty: Difficulty.EASY,
        estimatedTime: 120,
        targetKeys: 'z x c v b n m , .',
        targetFingers: 'Lower Row & Index Flex',
        instructions: 'Curl each finger down to strike Z-M, avoiding wrist twisting or peeking.',
        xpReward: 80,
        blocks: [
          { id: 'lcb_b4_1', type: ContentType.WORDS, content: 'zz xx cc vv bb nn mm , . zx cv bn m, .z xc vb nm' },
          { id: 'lcb_b4_2', type: ContentType.WORDS, content: 'zone zero exact calm cave brave mobile cavern next move,' },
          { id: 'lcb_b4_3', type: ContentType.SENTENCE, content: 'calm oxen comb vivid velvet vines near the bottom cave.' },
        ],
      },
      {
        id: 'les_shift',
        slug: 'shift-key-balance',
        title: 'Capitalization & Shift Balance',
        order: 5,
        difficulty: Difficulty.EASY,
        estimatedTime: 120,
        targetKeys: 'L-Shift R-Shift A-Z',
        targetFingers: 'Opposite Pinky Shift',
        instructions: 'Hold Right Shift with right pinky for left-hand capitals; hold Left Shift for right-hand capitals.',
        xpReward: 90,
        blocks: [
          { id: 'lcb_b5_1', type: ContentType.WORDS, content: 'Aa Ss Dd Ff Jj Kk Ll Qq Ww Ee Rr Uu Ii Oo Pp' },
          { id: 'lcb_b5_2', type: ContentType.SENTENCE, content: 'Alice and David met Kevin in Tokyo before Friday morning.' },
          { id: 'lcb_b5_3', type: ContentType.SENTENCE, content: 'London, Paris, Berlin, and Mumbai run clean TypeForge servers.' },
        ],
      },
      {
        id: 'les_beg_grad',
        slug: 'beginner-graduation-flow',
        title: 'Beginner Mastery: Alpha Cadence',
        order: 6,
        difficulty: Difficulty.EASY,
        estimatedTime: 150,
        targetKeys: 'a-z , .',
        targetFingers: 'Full 10-Finger Home Return',
        instructions: 'Type at an even metronome pace - accuracy unlocks speed.',
        xpReward: 120,
        blocks: [
          { id: 'lcb_b6_1', type: ContentType.SENTENCE, content: 'The quick brown fox jumps calmly over the lazy brown dog.' },
          { id: 'lcb_b6_2', type: ContentType.SENTENCE, content: 'Pack my box with five dozen clean liquor jugs before noon.' },
          { id: 'lcb_b6_3', type: ContentType.SENTENCE, content: 'Accuracy builds the silent foundation for effortless typing speed.' },
        ],
      },
    ],
  },
  {
    id: 'lp_intermediate',
    title: 'Intermediate',
    slug: 'intermediate',
    order: 2,
    difficulty: Difficulty.MEDIUM,
    description: 'Master bigram flow, top-row numbers, sentence punctuation, and multi-sentence endurance.',
    lessons: [
      {
        id: 'les_bottomrow',
        slug: 'bottom-row-shifts',
        title: 'Bigram Flow: High-Frequency Pairs',
        order: 1,
        difficulty: Difficulty.MEDIUM,
        estimatedTime: 120,
        targetKeys: 'th he in er an re on',
        targetFingers: 'Cross-Hand Bigram Sync',
        instructions: 'Read whole bigrams as single motion units instead of isolated single letters.',
        xpReward: 100,
        blocks: [
          { id: 'lcb_i1_1', type: ContentType.WORDS, content: 'th he in er an re on at en nd ti es or of to' },
          { id: 'lcb_i1_2', type: ContentType.WORDS, content: 'there other neither father mentor weather corner border winner' },
          { id: 'lcb_i1_3', type: ContentType.SENTENCE, content: 'Another bright morning begins when rhythm locks clean fingers together.' },
        ],
      },
      {
        id: 'les_numbers',
        slug: 'numbers-punctuation',
        title: 'Number Row Alignment',
        order: 2,
        difficulty: Difficulty.MEDIUM,
        estimatedTime: 150,
        targetKeys: '1 2 3 4 5 6 7 8 9 0',
        targetFingers: 'Top-Edge Reach',
        instructions: 'Extend cleanly to each digit lane without looking down.',
        xpReward: 110,
        blocks: [
          { id: 'lcb_i2_1', type: ContentType.NUMBER, content: '11 22 33 44 55 66 77 88 99 00 12 34 56 78 90' },
          { id: 'lcb_i2_2', type: ContentType.NUMBER, content: '104 289 350 472 518 693 741 826 905 2027 3000 5432' },
          { id: 'lcb_i2_3', type: ContentType.SENTENCE, content: 'Node 42 synced 1980 packets across port 6543 in 17 seconds.' },
        ],
      },
      {
        id: 'les_punct',
        slug: 'punctuation-precision',
        title: 'Quotes, Colons & Punctuation',
        order: 3,
        difficulty: Difficulty.MEDIUM,
        estimatedTime: 150,
        targetKeys: '; : \' " ? ! ( ) -',
        targetFingers: 'Right Pinky & Ring Precision',
        instructions: 'Let the right pinky handle quotes and colons while the left hand keeps rhythm.',
        xpReward: 120,
        blocks: [
          { id: 'lcb_i3_1', type: ContentType.PUNCTUATION, content: '; : ; : \' " \' " ? ! ? ! ( ) ( ) - --' },
          { id: 'lcb_i3_2', type: ContentType.SENTENCE, content: 'Wait: did you verify "strict-mode" before deploying, or not?' },
          { id: 'lcb_i3_3', type: ContentType.SENTENCE, content: 'Yes! "Clean keys," she noted, "prevent eighty percent of typos."' },
        ],
      },
      {
        id: 'les_trigrams',
        slug: 'left-right-alternation',
        title: 'Hand Alternation & Trigrams',
        order: 4,
        difficulty: Difficulty.MEDIUM,
        estimatedTime: 150,
        targetKeys: 'the and ing tion ent',
        targetFingers: 'Alternating Hand Rhythm',
        instructions: 'Feel the left-right drumbeat cadence on alternating English words.',
        xpReward: 130,
        blocks: [
          { id: 'lcb_i4_1', type: ContentType.WORDS, content: 'the and ing tion ent her for tha nth int ere tio' },
          { id: 'lcb_i4_2', type: ContentType.WORDS, content: 'focus panel light graph world crisp right hand rhythm motion' },
          { id: 'lcb_i4_3', type: ContentType.SENTENCE, content: 'Practicing alternating trigrams makes every long sentence feel lighter.' },
        ],
      },
      {
        id: 'les_hybrid',
        slug: 'numpad-symbols-hybrid',
        title: 'Mixed Digits & Real-World Data',
        order: 5,
        difficulty: Difficulty.MEDIUM,
        estimatedTime: 180,
        targetKeys: '0-9 $ % # @ : / .',
        targetFingers: 'Numeric & Symbol Shifts',
        instructions: 'Stay anchored as you transition cleanly between lowercase prose and shifted symbols.',
        xpReward: 140,
        blocks: [
          { id: 'lcb_i5_1', type: ContentType.SENTENCE, content: 'Invoice #408-B: $1,250.00 due by 09/15 at 10% net discount.' },
          { id: 'lcb_i5_2', type: ContentType.SENTENCE, content: 'Alert ops@typeforge.dev when CPU exceeds 88.5% on cluster #04.' },
          { id: 'lcb_i5_3', type: ContentType.SENTENCE, content: 'Build v2.14.0 shipped in 42s with 99.94% test pass rate.' },
        ],
      },
      {
        id: 'les_int_grad',
        slug: 'intermediate-graduation-sprint',
        title: 'Intermediate Mastery: Endurance Prose',
        order: 6,
        difficulty: Difficulty.MEDIUM,
        estimatedTime: 180,
        targetKeys: 'full-prose',
        targetFingers: 'Sustained 10-Finger Flow',
        instructions: 'Look two words ahead so your fingers never wait on your eyes.',
        xpReward: 160,
        blocks: [
          { id: 'lcb_i6_1', type: ContentType.PARAGRAPH, content: 'Reading two words ahead removes the stop-and-go stutter that limits average typists to forty words per minute.' },
          { id: 'lcb_i6_2', type: ContentType.PARAGRAPH, content: 'When your wrists stay neutral and fingers stay close to home keys, endurance grows without tension or fatigue.' },
          { id: 'lcb_i6_3', type: ContentType.SENTENCE, content: 'Hold steady focus across every character and clear the 95% precision gate.' },
        ],
      },
    ],
  },
  {
    id: 'lp_advanced',
    title: 'Advanced',
    slug: 'advanced',
    order: 3,
    difficulty: Difficulty.HARD,
    description: 'Command developer symbols, terminal flags, polyglot syntax, and high-WPM precision flow.',
    lessons: [
      {
        id: 'les_codereps',
        slug: 'precision-code-symbols',
        title: 'Code Symbols: Brackets & Braces',
        order: 1,
        difficulty: Difficulty.HARD,
        estimatedTime: 150,
        targetKeys: '{ } [ ] ( ) < >',
        targetFingers: 'Right Pinky Symbol Arc',
        instructions: 'Avoid glancing at the top-right cluster; snap back to J K L ; after each bracket.',
        xpReward: 170,
        blocks: [
          { id: 'lcb_a1_1', type: ContentType.CODE, content: '{ } [ ] ( ) < > {{}} [[]] (()) <> </> [] ()' },
          { id: 'lcb_a1_2', type: ContentType.CODE, content: 'const list: Array<number> = [1, 2, 3]; function ok() { return true; }' },
          { id: 'lcb_a1_3', type: ContentType.CODE, content: 'const map = { id: items[0], meta: { active: (a && b) } };' },
        ],
      },
      {
        id: 'les_operators',
        slug: 'operators-and-arrows',
        title: 'Operators, Arrows & Pipelines',
        order: 2,
        difficulty: Difficulty.HARD,
        estimatedTime: 180,
        targetKeys: '=> !== && || ?? ->',
        targetFingers: 'Shifted Symbol Transitions',
        instructions: 'Chain shifted and unshifted punctuation smoothly with alternating hands.',
        xpReward: 185,
        blocks: [
          { id: 'lcb_a2_1', type: ContentType.CODE, content: '=> !== === && || ?? -> |> <= >= += -=' },
          { id: 'lcb_a2_2', type: ContentType.CODE, content: 'const valid = (score >= 95 && errors <= 2) ?? false;' },
          { id: 'lcb_a2_3', type: ContentType.CODE, content: 'const next = items.filter((x) => x.wpm !== 0).map((x) => x.id);' },
        ],
      },
      {
        id: 'les_cli',
        slug: 'camelcase-and-cli',
        title: 'Identifiers, Snake_Case & CLI Flags',
        order: 3,
        difficulty: Difficulty.HARD,
        estimatedTime: 180,
        targetKeys: '_ - -- / : @ $ ~',
        targetFingers: 'Pinky Hyphen & Underscore',
        instructions: 'Keep steady rhythm on kebab-case CLI flags and snake_case variable identifiers.',
        xpReward: 200,
        blocks: [
          { id: 'lcb_a3_1', type: ContentType.CODE, content: 'snake_case_id kebab-flag --dry-run ~/projects/app /var/log/sys.log' },
          { id: 'lcb_a3_2', type: ContentType.CODE, content: 'git log --oneline -n 10 && npm run typecheck -- --noEmit' },
          { id: 'lcb_a3_3', type: ContentType.CODE, content: 'docker compose -f compose.prod.yml logs --tail=50 api_worker' },
        ],
      },
      {
        id: 'les_speedflow',
        slug: 'sustained-speed-flow',
        title: 'High-WPM Look-Ahead Rhythm',
        order: 4,
        difficulty: Difficulty.HARD,
        estimatedTime: 180,
        targetKeys: 'all-alpha',
        targetFingers: 'All Ten Fingers',
        instructions: 'Read phrases in chunks and suppress backtracking reflexes unless an error actually lands.',
        xpReward: 220,
        blocks: [
          { id: 'lcb_a4_1', type: ContentType.PARAGRAPH, content: 'Velocity follows rhythm when every transition between words remains relaxed, smooth, and completely uninterrupted.' },
          { id: 'lcb_a4_2', type: ContentType.PARAGRAPH, content: 'Great keyboard fluency feels quiet rather than frantic because efficient finger travel cuts wasted energy.' },
          { id: 'lcb_a4_3', type: ContentType.SENTENCE, content: 'Consistent precision outperforms bursts whenever endurance matters across long runs.' },
        ],
      },
      {
        id: 'les_polyglot',
        slug: 'polyglot-code-blocks',
        title: 'Polyglot Syntax: TS, Python & SQL',
        order: 5,
        difficulty: Difficulty.HARD,
        estimatedTime: 200,
        targetKeys: 'TS Py SQL',
        targetFingers: 'Full Developer Layout',
        instructions: 'Maintain smooth carriage flow across types, colons, quotes, and queries.',
        xpReward: 240,
        blocks: [
          { id: 'lcb_a5_1', type: ContentType.CODE, content: 'type Result<T> = { ok: true; data: T } | { ok: false; error: string };' },
          { id: 'lcb_a5_2', type: ContentType.CODE, content: 'def avg_wpm(runs: list[int]) -> float: return round(sum(runs) / len(runs), 1)' },
          { id: 'lcb_a5_3', type: ContentType.CODE, content: 'SELECT slug, COUNT(*) FROM "Lesson" WHERE "xpReward" >= 100 GROUP BY slug;' },
        ],
      },
      {
        id: 'les_adv_grad',
        slug: 'advanced-graduation-master',
        title: 'Mastery Trial: Technical Precision',
        order: 6,
        difficulty: Difficulty.HARD,
        estimatedTime: 240,
        targetKeys: 'all-keys',
        targetFingers: 'Complete Keyboard Mastery',
        instructions: 'Stay calm, breathe evenly, and strike every key with deliberate precision.',
        xpReward: 300,
        blocks: [
          { id: 'lcb_a6_1', type: ContentType.CODE, content: 'const gate = (acc: number): boolean => acc >= 95 && !Number.isNaN(acc);' },
          { id: 'lcb_a6_2', type: ContentType.SENTENCE, content: 'Deploy #409 passed edge checks: latency 18.4ms, uptime 99.98%, 0 errors.' },
          { id: 'lcb_a6_3', type: ContentType.PARAGRAPH, content: 'Mastery is measured not by a single lucky sprint, but by calm control across code, numbers, and prose alike.' },
        ],
      },
    ],
  },
];

async function main() {
  console.log('Seeding database...');
  const adminEmail = 'admin@typeforge.local';
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        name: 'Admin',
        email: adminEmail,
        role: 'ADMIN',
        hashedPassword: '$2b$12$P5Gtzim6KBctRdaJIex43.tXLc2xB.36r7JhF6eg/svvpXa0wDgM.',
        settings: {
          create: {
            leaderboardVisible: true,
            preferredDuration: PreferredDuration.S60,
            language: 'en',
            theme: 'dark',
            accentColor: 'blue',
            fontFamily: 'Inter',
            fontSize: 16,
            notificationsEnabled: true,
          },
        },
      },
    });
  }

  for (const pathData of LESSON_CURRICULUM) {
    const pathRecord = await prisma.lessonPath.upsert({
      where: { slug: pathData.slug },
      update: {
        title: pathData.title,
        order: pathData.order,
        description: pathData.description,
        difficulty: pathData.difficulty,
      },
      create: {
        id: pathData.id,
        title: pathData.title,
        slug: pathData.slug,
        order: pathData.order,
        description: pathData.description,
        difficulty: pathData.difficulty,
      },
    });

    for (const lessonData of pathData.lessons) {
      const lessonRecord = await prisma.lesson.upsert({
        where: { slug: lessonData.slug },
        update: {
          lessonPathId: pathRecord.id,
          title: lessonData.title,
          order: lessonData.order,
          description: `Finger-by-finger precision training: ${lessonData.title}`,
          difficulty: lessonData.difficulty,
          estimatedTime: lessonData.estimatedTime,
          targetKeys: lessonData.targetKeys,
          targetFingers: lessonData.targetFingers,
          instructions: lessonData.instructions,
          xpReward: lessonData.xpReward,
        },
        create: {
          id: lessonData.id,
          lessonPathId: pathRecord.id,
          title: lessonData.title,
          slug: lessonData.slug,
          order: lessonData.order,
          description: `Finger-by-finger precision training: ${lessonData.title}`,
          difficulty: lessonData.difficulty,
          estimatedTime: lessonData.estimatedTime,
          targetKeys: lessonData.targetKeys,
          targetFingers: lessonData.targetFingers,
          instructions: lessonData.instructions,
          xpReward: lessonData.xpReward,
        },
      });

      await prisma.lessonContentBlock.deleteMany({
        where: { lessonId: lessonRecord.id },
      });

      await prisma.lessonContentBlock.createMany({
        data: lessonData.blocks.map((b, idx) => ({
          id: b.id,
          lessonId: lessonRecord.id,
          type: b.type,
          content: b.content,
          order: idx + 1,
        })),
      });
    }
  }

  const quoteCategory = await prisma.category.upsert({
    where: { slug: 'quotes' },
    update: {},
    create: {
      name: 'Quotes',
      slug: 'quotes',
      description: 'Inspirational and famous quotes to practice.',
    },
  });
  await prisma.practiceContent.createMany({
    data: [
      {
        type: ContentType.QUOTE,
        difficulty: Difficulty.EASY,
        content: 'The only way to do great work is to love what you do.',
        categoryId: quoteCategory.id,
      },
      {
        type: ContentType.QUOTE,
        difficulty: Difficulty.MEDIUM,
        content: 'Success is not final, failure is not fatal: it is the courage to continue that counts.',
        categoryId: quoteCategory.id,
      },
    ],
    skipDuplicates: true,
  });

  await prisma.achievement.createMany({
    data: [
      {
        name: 'First Steps',
        slug: 'first-lesson',
        description: 'Complete your first lesson',
        xpReward: 100,
      },
      {
        name: 'Speed Demon',
        slug: '50-wpm',
        description: 'Reach 50 WPM in a session',
        xpReward: 200,
      },
      {
        name: 'Accuracy Ace',
        slug: '95-accuracy',
        description: 'Achieve 95% accuracy in any session',
        xpReward: 200,
      },
    ],
    skipDuplicates: true,
  });
  console.log('Seeding complete (18 lessons, 54 blocks)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
