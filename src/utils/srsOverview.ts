// ============================================================
// src/utils/srsOverview.ts
// Fonctions pures de calcul pour la vue d'ensemble Réviser v2
// ============================================================

import type { CardState } from '@/utils/srsEngine';
import { isNew, isDue, isLearned } from '@/utils/srsEngine';
import {
  REVIEW_SESSION_SIZE,
  REVIEW_SESSION_SIZE_SMALL,
  REVIEW_SMALL_THRESHOLD,
  REVIEW_NEW_PER_DAY,
  REVIEW_MAX_DUE_PER_SESSION,
} from '@/config/appConfig';

export interface ReviewOverview {
  dueCount: number;
  newTotal: number;
  newAvailable: number;
  newWaiting: number;
  inProgressCount: number;
  learnedCount: number;
  totalCards: number;
  sessionCards: number;
  sessionDue: number;
  sessionNew: number;
  isUpToDate: boolean;
}

/**
 * Calcule les statistiques d'ensemble des cartes SRS pour l'écran Réviser v2.
 * - srsCards undefined ou {} -> tout à 0 et isUpToDate true.
 * - newIntroducedToday négatif ou NaN traité comme 0.
 * - newAvailable jamais négatif.
 * - Aucune mutation de l'entrée.
 */
export function getReviewOverview(
  srsCards: Record<string, CardState> | undefined,
  todayKey: string,
  newIntroducedToday: number = 0
): ReviewOverview {
  const safeIntroduced = Math.max(0, isNaN(newIntroducedToday) ? 0 : newIntroducedToday);

  if (!srsCards || Object.keys(srsCards).length === 0) {
    return {
      dueCount: 0,
      newTotal: 0,
      newAvailable: 0,
      newWaiting: 0,
      inProgressCount: 0,
      learnedCount: 0,
      totalCards: 0,
      sessionCards: 0,
      sessionDue: 0,
      sessionNew: 0,
      isUpToDate: true,
    };
  }

  const cards = Object.values(srsCards);
  const totalCards = cards.length;

  let dueCount = 0;
  let newTotal = 0;
  let learnedCount = 0;

  cards.forEach(card => {
    if (!card) return;
    if (isNew(card)) {
      newTotal++;
    } else if (isDue(card, todayKey)) {
      dueCount++;
    }

    if (isLearned(card)) {
      learnedCount++;
    }
  });

  const inProgressCount = Math.max(0, totalCards - newTotal - learnedCount);

  const remainingNewCap = Math.max(0, REVIEW_NEW_PER_DAY - safeIntroduced);
  const newAvailable = Math.max(0, Math.min(newTotal, remainingNewCap));
  const newWaiting = Math.max(0, newTotal - newAvailable);

  const sessionLimit = dueCount < REVIEW_SMALL_THRESHOLD
    ? REVIEW_SESSION_SIZE_SMALL
    : REVIEW_SESSION_SIZE;

  const dueInSession = Math.min(dueCount, REVIEW_MAX_DUE_PER_SESSION);
  const sessionDue = Math.min(dueInSession, sessionLimit);
  const sessionCards = Math.min(dueInSession + newAvailable, sessionLimit);
  const sessionNew = sessionCards - sessionDue;

  const isUpToDate = dueCount === 0 && newAvailable === 0;

  return {
    dueCount,
    newTotal,
    newAvailable,
    newWaiting,
    inProgressCount,
    learnedCount,
    totalCards,
    sessionCards,
    sessionDue,
    sessionNew,
    isUpToDate,
  };
}

/**
 * Renvoie le nombre de cartes dont isLearned(card) est vrai dans le dictionnaire srsCards (0 si srsCards est undefined).
 */
export function countLearnedCards(
  srsCards: Record<string, CardState> | undefined
): number {
  if (!srsCards) return 0;
  return Object.values(srsCards).filter(c => c && isLearned(c)).length;
}
