// ============================================================
// src/utils/reviewSession.ts
// Moteur pur et déterministe de session de révision (Réviser v2)
// ============================================================

import type { ActivityLog } from '@/types';
import {
  CardState,
  createCard,
  reviewCard,
  isNew,
  isDue,
  getStage,
  isLearned,
  sortByPriority,
} from '@/utils/srsEngine';
import {
  getAllReviewItems,
  chooseFormat,
  buildReviewCard,
  ReviewItem,
  ReviewCardData,
} from '@/utils/reviewCardGenerator';
import { getReviewOverview } from '@/utils/srsOverview';
import { GAMIFICATION } from '@/constants';

export const MAX_RETRIES_PER_CARD = 2;

export interface SessionItem {
  cardId: string;
  wasNew: boolean;
  stage: 'fragile' | 'medium' | 'advanced';
  cardData: ReviewCardData;
  isRetry: boolean;
  attempt: number;
  retryVariants: ReviewCardData[];
}

export interface FirstAttempt {
  before: CardState;
  after: CardState;
  quality: number;
  wasNew: boolean;
}

export interface ReviewSessionState {
  todayKey: string;
  items: SessionItem[];
  index: number;
  startStates: Record<string, CardState>;
  firstAttempts: Record<string, FirstAttempt>;
  isCompleted: boolean;
}

export interface SessionSummary {
  reviewedCount: number;
  newIntroducedCount: number;
  correctCount: number;
  missedCount: number;
  newlyLearnedCount: number;
}

/**
 * Renvoie le nombre de nouvelles cartes déjà introduites aujourd'hui d'après le journal d'activité.
 */
export function getNewIntroducedToday(
  activityLog: ActivityLog | undefined,
  todayKey: string
): number {
  if (!activityLog || !activityLog[todayKey]) return 0;
  return activityLog[todayKey].newCardsIntroduced ?? 0;
}

/**
 * Construit la file initiale d'une session de révision de façon déterministe.
 * - Ne garde que les cartes dont l'item existe dans le contenu.
 * - Tri des cartes dues via sortByPriority.
 * - Tri des cartes nouvelles selon l'ordre du programme (getAllReviewItems).
 * - pool = ReviewItem des cartes de l'élève dans l'ordre de getAllReviewItems.
 * - Enregistre startStates pour chaque carte de la file.
 * - Ne mute pas ses entrées.
 */
export function buildReviewSession(
  srsCards: Record<string, CardState> | undefined,
  todayKey: string,
  lang: string = 'fr',
  seed: number = 42,
  newIntroducedToday: number = 0
): ReviewSessionState {
  const allItems = getAllReviewItems(lang);
  const itemsMap = new Map<string, ReviewItem>();
  allItems.forEach(item => itemsMap.set(item.id, item));

  // 1. Filtrer les cartes du profil dont l'item existe réellement dans le contenu
  const rawCards = srsCards ?? {};
  const validCardsMap: Record<string, CardState> = {};
  Object.keys(rawCards).forEach(id => {
    if (itemsMap.has(id) && rawCards[id]) {
      validCardsMap[id] = rawCards[id];
    }
  });

  // 2. Calcul des nombres dus et nouveaux via getReviewOverview (aucun plafond dupliqué)
  const overview = getReviewOverview(validCardsMap, todayKey, newIntroducedToday);

  // 3. Extraction des cartes dues (triées par priorité)
  const dueCardStates = Object.values(validCardsMap).filter(
    c => !isNew(c) && isDue(c, todayKey)
  );
  const sortedDueStates = sortByPriority(dueCardStates, todayKey);
  const selectedDueStates = sortedDueStates.slice(0, overview.sessionDue);

  // 4. Extraction des cartes nouvelles (dans l'ORDRE DU PROGRAMME de getAllReviewItems)
  const newCardStatesMap = new Map<string, CardState>();
  Object.values(validCardsMap).forEach(c => {
    if (isNew(c)) {
      newCardStatesMap.set(c.id, c);
    }
  });

  const selectedNewStates: CardState[] = [];
  allItems.forEach(item => {
    if (selectedNewStates.length < overview.sessionNew && newCardStatesMap.has(item.id)) {
      selectedNewStates.push(newCardStatesMap.get(item.id)!);
    }
  });

  // 5. File combinée : dues d'abord, puis nouvelles
  const combinedStates = [...selectedDueStates, ...selectedNewStates];

  // 6. Pool = ReviewItem des cartes de l'élève (ids de validCardsMap) dans l'ordre de getAllReviewItems
  const studentCardIds = new Set(Object.keys(validCardsMap));
  const pool = allItems.filter(item => studentCardIds.has(item.id));

  // 7. startStates : copie de l'état de chaque carte au démarrage
  const startStates: Record<string, CardState> = {};
  combinedStates.forEach(cardState => {
    startStates[cardState.id] = { ...cardState };
  });

  // 8. Construction des SessionItem avec le format approprié et ses 2 variantes de rattrapage
  const items: SessionItem[] = combinedStates.map((cardState, rank) => {
    const item = itemsMap.get(cardState.id)!;
    const cardIsNew = isNew(cardState);
    const stage = cardIsNew ? 'fragile' : getStage(cardState);
    const format = chooseFormat(stage, rank);
    const cardData = buildReviewCard(item, format, pool, seed + rank);

    const variant1 = format === 'flip' ? cardData : buildReviewCard(item, format, pool, seed + rank + 1000);
    const variant2 = format === 'flip' ? cardData : buildReviewCard(item, format, pool, seed + rank + 2000);

    return {
      cardId: cardState.id,
      wasNew: cardIsNew,
      stage,
      cardData,
      isRetry: false,
      attempt: 0,
      retryVariants: [variant1, variant2],
    };
  });

  return {
    todayKey,
    items,
    index: 0,
    startStates,
    firstAttempts: {},
    isCompleted: items.length === 0,
  };
}

/**
 * Traite la réponse apportée à une carte pendant la session.
 * - Anti double appui : renvoie EXACTEMENT le même objet state si state.isCompleted ou expectedIndex !== state.index.
 * - Première réponse (attempt === 0 et non dans firstAttempts) :
 *   calcule SM-2 à partir de state.startStates[item.cardId] et l'enregistre dans firstAttempts.
 * - Rattrapage : si quality < 3 ET attempt < MAX_RETRIES_PER_CARD, insère un item de rattrapage à min(index + 4, newItems.length).
 * - Ne mute pas l'entrée.
 */
export function submitAnswer(
  state: ReviewSessionState,
  expectedIndex: number,
  quality: number
): { state: ReviewSessionState; firstAttempt?: FirstAttempt } {
  if (
    !state ||
    state.isCompleted ||
    expectedIndex !== state.index ||
    state.index >= state.items.length
  ) {
    return { state };
  }

  const currentItem = state.items[state.index];
  const cardId = currentItem.cardId;

  const newItems = [...state.items];
  const newFirstAttempts = { ...state.firstAttempts };
  let firstAttempt: FirstAttempt | undefined = undefined;

  const isFirstPass = currentItem.attempt === 0 && !newFirstAttempts[cardId];

  if (isFirstPass) {
    // Premier passage : calcul SM-2 depuis l'état initial conservé dans startStates
    const before = state.startStates[cardId] ?? createCard(cardId, state.todayKey, false);
    const after = reviewCard(before, quality, state.todayKey);
    const wasNew = currentItem.wasNew;

    firstAttempt = {
      before,
      after,
      quality,
      wasNew,
    };

    newFirstAttempts[cardId] = firstAttempt;
  }

  // En cas d'échec (quality < 3) et s'il reste des tentatives de rattrapage (< MAX_RETRIES_PER_CARD)
  if (quality < 3 && currentItem.attempt < MAX_RETRIES_PER_CARD) {
    const nextAttemptNum = currentItem.attempt + 1;
    const nextCardData = currentItem.retryVariants[nextAttemptNum - 1] ?? currentItem.cardData;

    const retryItem: SessionItem = {
      cardId: currentItem.cardId,
      wasNew: currentItem.wasNew,
      stage: currentItem.stage,
      cardData: nextCardData,
      isRetry: true,
      attempt: nextAttemptNum,
      retryVariants: currentItem.retryVariants,
    };

    const insertPos = Math.min(state.index + 4, newItems.length);
    newItems.splice(insertPos, 0, retryItem);
  }

  const nextIndex = state.index + 1;
  const isCompleted = nextIndex >= newItems.length;

  const nextState: ReviewSessionState = {
    ...state,
    items: newItems,
    index: nextIndex,
    firstAttempts: newFirstAttempts,
    isCompleted,
  };

  return { state: nextState, firstAttempt };
}

/**
 * Renvoie l'élément de session actuellement actif.
 */
export function getCurrentItem(state: ReviewSessionState): SessionItem | undefined {
  if (!state || state.isCompleted || state.index >= state.items.length) {
    return undefined;
  }
  return state.items[state.index];
}

/**
 * Calcule le résumé final de la session à partir des premiers essais enregistrés.
 */
export function computeSessionSummary(state: ReviewSessionState): SessionSummary {
  const attempts = Object.values(state?.firstAttempts ?? {});
  const reviewedCount = attempts.length;

  let newIntroducedCount = 0;
  let correctCount = 0;
  let missedCount = 0;
  let newlyLearnedCount = 0;

  attempts.forEach(att => {
    if (att.wasNew) {
      newIntroducedCount++;
    }
    if (att.quality >= 3) {
      correctCount++;
    } else {
      missedCount++;
    }
    if (!isLearned(att.before) && isLearned(att.after)) {
      newlyLearnedCount++;
    }
  });

  return {
    reviewedCount,
    newIntroducedCount,
    correctCount,
    missedCount,
    newlyLearnedCount,
  };
}

/**
 * Calcule l'XP gagné lors d'une session de révision (0 si pas de bonne réponse, sinon ceil(correct/2) plafonné à GAMIFICATION.XP_PER_LESSON).
 */
export function computeSessionXp(summary: SessionSummary): number {
  if (!summary || summary.correctCount <= 0) return 0;
  return Math.min(GAMIFICATION.XP_PER_LESSON, Math.ceil(summary.correctCount / 2));
}

/**
 * Évalue si le choix de l'utilisateur correspond au bon index dans les options.
 */
export function evaluateChoice(cardData: ReviewCardData, selectedIndex: number): boolean {
  return cardData?.correctIndex !== undefined && selectedIndex === cardData.correctIndex;
}

/**
 * Évalue si la réponse Vrai/Faux de l'utilisateur est correcte.
 */
export function evaluateTrueFalse(cardData: ReviewCardData, userSaysTrue: boolean): boolean {
  return cardData?.isTrue !== undefined && userSaysTrue === cardData.isTrue;
}

/**
 * Calcule le nombre de points de progression à afficher (0 à 3).
 */
export function getProgressDots(repetitions: number): number {
  if (isNaN(repetitions) || repetitions <= 0) return 0;
  return Math.min(3, Math.max(0, Math.floor(repetitions)));
}
