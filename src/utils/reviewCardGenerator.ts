// ============================================================
// src/utils/reviewCardGenerator.ts
// Générateur pur et déterministe de cartes de révision (Réviser v2)
// ============================================================

import { ALL_LOCAL_LESSONS } from '@/content/lessons';
import { getVocabText, normalizeContentLang } from '@/utils/contentText';

export type ReviewFormat =
  | 'emoji_choice'
  | 'true_false'
  | 'flip'
  | 'listen_choice'
  | 'match_round';

export interface ReviewItem {
  id: string;
  lessonId: string;
  moduleId: string;
  front: string;
  back: string;
  phonetic: string;
  emoji: string;
  ttsText: string;
}

export interface ReviewChoice {
  id: string;
  text: string;
}

export interface ReviewCardData {
  format: ReviewFormat;
  cardId: string;
  front: string;
  back: string;
  phonetic: string;
  emoji: string;
  audioId: string;
  ttsText: string;
  options?: ReviewChoice[];
  correctIndex?: number;
  shownBack?: string;
  isTrue?: boolean;
}

export interface BonusRound {
  pairs: { id: string; front: string; back: string }[];
}

// ── PRNG Déterministe (Mulberry32) ───────────────────────────
export function hashString(str: string): number {
  let hash = 0;
  if (!str) return 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return hash >>> 0;
}

export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── Cache global des items par langue ────────────────────────
const itemsCache = new Map<string, ReviewItem[]>();

/**
 * Renvoie les 735 ReviewItem (non 'sound') de ALL_LOCAL_LESSONS pour la langue spécifiée.
 */
export function getAllReviewItems(lang: string = 'fr'): ReviewItem[] {
  const normLang = normalizeContentLang(lang);
  if (itemsCache.has(normLang)) {
    return itemsCache.get(normLang)!;
  }

  const items: ReviewItem[] = [];

  ALL_LOCAL_LESSONS.forEach(lesson => {
    (lesson.discoveryItems || []).forEach(rawItem => {
      if (rawItem.itemType !== 'sound') {
        const localized = getVocabText(rawItem, normLang);
        items.push({
          id: localized.id,
          lessonId: lesson.id,
          moduleId: lesson.moduleId,
          front: localized.front || '',
          back: localized.back || '',
          phonetic: localized.phonetic || '',
          emoji: localized.emoji || '',
          ttsText: (localized as any).ttsText || localized.front || '',
        });
      }
    });
  });

  itemsCache.set(normLang, items);
  return items;
}

/**
 * Récupère un ReviewItem par son ID et la langue choisie.
 */
export function getReviewItem(id: string, lang: string = 'fr'): ReviewItem | undefined {
  const items = getAllReviewItems(lang);
  return items.find(item => item.id === id);
}

/**
 * Choisit le format de carte selon le stade et le rang.
 */
export function chooseFormat(
  stage: 'fragile' | 'medium' | 'advanced',
  rank: number
): ReviewFormat {
  if (stage === 'fragile') {
    return 'emoji_choice';
  }
  if (stage === 'medium') {
    return rank % 2 === 0 ? 'true_false' : 'flip';
  }
  // advanced
  return rank % 2 === 0 ? 'flip' : 'listen_choice';
}

export const CONFUSABLE_PAIRS: [string, string][] = [
  ['v_15_1_03', 'v_15_1_07'],
  ['v_10_3_03', 'v_10_3_08'],
  ['v_20_8_01', 'v_20_8_03'],
];

export function areConfusable(idA: string, idB: string): boolean {
  if (!idA || !idB || idA === idB) return false;
  return CONFUSABLE_PAIRS.some(
    ([a, b]) => (a === idA && b === idB) || (a === idB && b === idA)
  );
}

function cleanStr(s: string): string {
  return (s || '').trim().toLowerCase();
}

/**
 * Vérifie si un candidat est un distracteur valide par rapport à la carte et aux distracteurs déjà retenus.
 */
function isValidDistractor(
  candidate: ReviewItem,
  card: ReviewItem,
  chosen: ReviewItem[]
): boolean {
  if (candidate.id === card.id) return false;
  if (areConfusable(candidate.id, card.id)) return false;

  const cardFront = cleanStr(card.front);
  const cardBack = cleanStr(card.back);
  const cardEmoji = cleanStr(card.emoji);

  const candFront = cleanStr(candidate.front);
  const candBack = cleanStr(candidate.back);
  const candEmoji = cleanStr(candidate.emoji);

  if (candFront === cardFront || candBack === cardBack || candEmoji === cardEmoji) {
    return false;
  }

  for (const c of chosen) {
    if (areConfusable(candidate.id, c.id)) return false;
    if (
      cleanStr(c.front) === candFront ||
      cleanStr(c.back) === candBack ||
      cleanStr(c.emoji) === candEmoji
    ) {
      return false;
    }
  }

  return true;
}

/**
 * Sélectionne de façon déterministe `count` distracteurs triés par proximité.
 */
function selectDistractors(
  card: ReviewItem,
  pool: ReviewItem[],
  count: number,
  rng: () => number
): ReviewItem[] {
  const chosen: ReviewItem[] = [];

  // Groupes de proximité
  const sameLesson: ReviewItem[] = [];
  const sameModule: ReviewItem[] = [];
  const otherPool: ReviewItem[] = [];

  pool.forEach(item => {
    if (isValidDistractor(item, card, [])) {
      if (item.lessonId === card.lessonId) {
        sameLesson.push(item);
      } else if (item.moduleId === card.moduleId) {
        sameModule.push(item);
      } else {
        otherPool.push(item);
      }
    }
  });

  sameLesson.sort((a, b) => a.id.localeCompare(b.id));
  sameModule.sort((a, b) => a.id.localeCompare(b.id));
  otherPool.sort((a, b) => a.id.localeCompare(b.id));

  const shuffleInPlace = (arr: ReviewItem[]) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const temp = arr[i];
      arr[i] = arr[j];
      arr[j] = temp;
    }
  };

  shuffleInPlace(sameLesson);
  shuffleInPlace(sameModule);
  shuffleInPlace(otherPool);

  const candidates = [...sameLesson, ...sameModule, ...otherPool];

  for (const cand of candidates) {
    if (chosen.length >= count) break;
    if (isValidDistractor(cand, card, chosen)) {
      chosen.push(cand);
    }
  }

  return chosen;
}

/**
 * Construit la structure de données d'une carte de révision de façon déterministe.
 */
export function buildReviewCard(
  card: ReviewItem,
  format: ReviewFormat,
  pool: ReviewItem[],
  seed: number
): ReviewCardData {
  if (format === 'match_round') {
    throw new Error("Format 'match_round' is not supported by buildReviewCard. Use buildBonusRound instead.");
  }

  const baseData: ReviewCardData = {
    format,
    cardId: card.id,
    front: card.front,
    back: card.back,
    phonetic: card.phonetic,
    emoji: card.emoji,
    audioId: card.id,
    ttsText: card.ttsText,
  };

  if (format === 'flip') {
    return baseData;
  }

  // PRNG propre à la carte
  const cardSeed = (seed >>> 0) ^ hashString(card.id);
  const rng = seededRandom(cardSeed);

  if (format === 'emoji_choice' || format === 'listen_choice') {
    const distractors = selectDistractors(card, pool, 2, rng);
    if (distractors.length < 2) {
      // Repli sur flip
      return { ...baseData, format: 'flip' };
    }

    const rawOptions = [
      { id: card.id, text: card.back },
      { id: distractors[0].id, text: distractors[0].back },
      { id: distractors[1].id, text: distractors[1].back },
    ];

    // Mélange déterministe
    for (let i = rawOptions.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const temp = rawOptions[i];
      rawOptions[i] = rawOptions[j];
      rawOptions[j] = temp;
    }

    const correctIndex = rawOptions.findIndex(opt => opt.id === card.id);

    return {
      ...baseData,
      options: rawOptions,
      correctIndex,
    };
  }

  if (format === 'true_false') {
    const distractors = selectDistractors(card, pool, 1, rng);
    if (distractors.length < 1) {
      // Repli sur flip
      return { ...baseData, format: 'flip' };
    }

    const isTrue = rng() >= 0.5;
    const shownBack = isTrue ? card.back : distractors[0].back;

    return {
      ...baseData,
      shownBack,
      isTrue,
    };
  }

  return baseData;
}

/**
 * Construit une manche bonus de 4 paires déterministe.
 */
export function buildBonusRound(cards: ReviewItem[], seed: number): BonusRound | null {
  if (!Array.isArray(cards) || cards.length < 4) {
    return null;
  }

  const rng = seededRandom(seed ^ hashString('bonus_round'));
  const candidates = [...cards].sort((a, b) => a.id.localeCompare(b.id));

  // Mélange déterministe
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const temp = candidates[i];
    candidates[i] = candidates[j];
    candidates[j] = temp;
  }

  const chosen: ReviewItem[] = [];

  for (const cand of candidates) {
    if (chosen.length >= 4) break;
    if (isValidDistractor(cand, chosen[0] ?? { id: '', front: '', back: '', emoji: '' } as any, chosen)) {
      chosen.push(cand);
    }
  }

  if (chosen.length < 4) {
    return null;
  }

  return {
    pairs: chosen.map(c => ({
      id: c.id,
      front: c.front,
      back: c.back,
    })),
  };
}
