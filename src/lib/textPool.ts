import type { SupportedLanguageCode } from './languages';

/** Fisher-Yates unbiased shuffle returning a new array. */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Picks a random item from `items` different from `previous` whenever at least 2 items exist.
 */
export function pickNextNonRepeating<T>(items: readonly T[], previous: T | null | undefined): T {
  if (items.length === 0) {
    throw new Error('pickNextNonRepeating requires at least one item');
  }
  if (items.length === 1) return items[0];
  const candidates = previous === undefined || previous === null
    ? items
    : items.filter((item) => item !== previous);
  const pool = candidates.length > 0 ? candidates : items;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Builds a non-repeating shuffled queue of up to `count` unique items.
 * Cycles reshuffled decks only if `count > items.length`.
 */
export function buildUniqueQueue<T>(items: readonly T[], count = items.length): T[] {
  if (items.length === 0 || count <= 0) return [];
  const result: T[] = [];
  let bag = shuffleArray(items);

  while (result.length < count) {
    if (bag.length === 0) {
      bag = shuffleArray(items);
      if (bag.length > 1 && bag[0] === result[result.length - 1]) {
        [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
      }
    }
    const next = bag.shift();
    if (next !== undefined) result.push(next);
  }
  return result;
}

/**
 * Concatenates shuffled passages from multiple pools until `targetWords` words is reached,
 * ensuring timed sprints & zen streams never repeat the same single sentence.
 */
export function buildVariedTimedCorpus(
  pools: readonly (readonly string[])[],
  targetWords = 180
): string {
  const uniqueItems = Array.from(
    new Set(pools.flat().map((s) => s.trim()).filter(Boolean))
  );
  if (uniqueItems.length === 0) {
    return 'Consistent finger placement and steady cadence build effortless speed over time.';
  }

  const shuffled = shuffleArray(uniqueItems);
  const chunks: string[] = [];
  let wordCount = 0;
  let idx = 0;

  while (wordCount < targetWords) {
    const piece = shuffled[idx % shuffled.length];
    chunks.push(piece);
    wordCount += piece.split(/\s+/).filter(Boolean).length;
    idx += 1;
    if (idx % shuffled.length === 0 && idx < shuffled.length * 4) {
      // Avoid exact wrap pattern if the deck runs through once
      const rotated = shuffled.shift();
      if (rotated) shuffled.push(rotated);
    }
  }

  return chunks.join(' ');
}

/** Localized drill passages used when a user selects ES / FR / DE / HI in Practice or Languages. */
export const LOCALIZED_PRACTICE_PASSAGES: Record<Exclude<SupportedLanguageCode, 'en'>, string[]> = {
  es: [
    'La practica constante convierte cada pulsacion en memoria muscular limpia y precisa.',
    'Escribir codigo rapido exige ritmo estable, postura relajada y cero prisa innecesaria.',
    'Cada linea escrita sin errores fortalece tu velocidad natural en proyectos reales.',
    'Domina las teclas base primero y tus dedos encontraran el camino sin mirar el teclado.',
    'La disciplina diaria supera cualquier atajo cuando entrenas precision bajo presion.',
    'Respira tranquilo, mantén las muñecas rectas y deja que la cadencia guie cada palabra.',
  ],
  fr: [
    'La precision au clavier repose sur une posture stable et un rythme regulier a chaque ligne.',
    'En programmation, la clarte du geste vaut toujours mieux que la precipitation.',
    'Chaque session sans erreur renforce vos automatismes sur les touches principales.',
    'Gardez les doigts detendus au-dessus de la rangee centrale et suivez la cadence.',
    'Un entrainement court mais attentif transforme votre vitesse sur la duree.',
    'Codez avec fluidite en evitant les retours arriere inutiles pendant la frappe.',
  ],
  de: [
    'Praezises Tippen entsteht durch ruhigen Rhythmus und saubere Fingerwege auf der Grundreihe.',
    'Wer beim Programmieren sauber trifft, spart spaeter viel Zeit bei jeder Korrektur.',
    'Konzentriere dich zuerst auf fehlerfreie Zeichenfolge, die Geschwindigkeit folgt von selbst.',
    'Halte deine Handgelenke locker und nutze alle zehn Finger fuer gleichmaessige Belastung.',
    'Kurze taegliche Uebungen verbessern Ausdauer, Konzentration und Codefluss spuerbar.',
    'Jeder ruhige Tastenanschlag staerkt das Muskelgedaechtnis fuer komplexe Syntax.',
  ],
  hi: [
    'Rozana sahi cadence aur clean accuracy ke saath practice karne se typing speed naturally badhti hai.',
    'Code likhte samay galati kam karne ka sabse tez tarika home row position maintain rakhna hai.',
    'Har keystroke par dhyan dene se finger travel kam hota hai aur focus strong banta hai.',
    'Bina keyboard dekhe type karne ki aadat aapko real developer projects mein tez banati hai.',
    'Tez typing sirf speed nahi balki steady rhythm, calm posture aur zero panic ka result hai.',
    'Chhote focused drills roz karne se mushkil symbol keys bhi aasani se yaad ho jaati hain.',
  ],
};
