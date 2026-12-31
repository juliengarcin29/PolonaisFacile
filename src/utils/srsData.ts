// ============================================================
// src/utils/srsData.ts
// Fonctions pures de gestion des cartes SRS et d'application des sessions
// ============================================================

import type { User, UserProgress, ActivityLogDay } from '@/types';
import { ALL_LOCAL_LESSONS } from '@/content/lessons';
import { CardState, createCard, isNew } from '@/utils/srsEngine';
import { pruneActivityLog } from '@/utils/activityUtils';

/**
 * Table précalculée une seule fois au chargement du module :
 * lessonId -> tableau des IDs de VocabItem (hors itemType === 'sound')
 * Exclut les leçons du module 1, les dictées et les dialogues.
 */
const LESSON_CARD_IDS_MAP: Record<string, string[]> = {};

ALL_LOCAL_LESSONS.forEach(lesson => {
  const modNum = parseInt(lesson.moduleId.replace('module_', ''), 10);
  if (modNum === 1) return; // Module 1 exclu (cartes sound)

  const cardIds: string[] = [];
  (lesson.discoveryItems || []).forEach(item => {
    if (item.itemType !== 'sound' && item.id) {
      cardIds.push(item.id);
    }
  });

  if (cardIds.length > 0) {
    LESSON_CARD_IDS_MAP[lesson.id] = cardIds;
  }
});

/**
 * Renvoie la liste des identifiants de cartes (VocabItem non 'sound') pour une leçon donnée.
 * Renvoie [] pour un id inconnu, pour dictation_..., dialogue_... et pour le module 1.
 */
export function getLessonCardIds(lessonId: string): string[] {
  if (!lessonId || lessonId.startsWith('dictation_') || lessonId.startsWith('dialogue_')) {
    return [];
  }
  return LESSON_CARD_IDS_MAP[lessonId] || [];
}

/**
 * Ajoute les cartes manquantes pour une liste d'identifiants de leçons.
 * Ne modifie ni ne remplace jamais une carte déjà existante.
 * Ne mute pas ses entrées.
 */
export function addMissingCards(
  existing: Record<string, CardState> | undefined,
  lessonIds: string[],
  todayKey: string
): Record<string, CardState> {
  const result: Record<string, CardState> = { ...(existing || {}) };

  if (!Array.isArray(lessonIds) || lessonIds.length === 0) {
    return result;
  }

  const uniqueLessonIds = Array.from(new Set(lessonIds));

  uniqueLessonIds.forEach(lessonId => {
    const cardIds = getLessonCardIds(lessonId);
    cardIds.forEach(cardId => {
      if (!result[cardId]) {
        result[cardId] = createCard(cardId, todayKey, false);
      }
    });
  });

  return result;
}

/**
 * Applique les résultats d'une session de révision à l'utilisateur (fonction pure).
 * Ne touche ni à l'XP ni aux autres champs. Ne mute pas l'entrée.
 */
export function applyReviewSessionToUser(
  user: User,
  updatedCards: CardState[],
  cardsReviewedCount: number,
  todayKey: string
): User {
  if (cardsReviewedCount <= 0 && (!updatedCards || updatedCards.length === 0)) {
    return user;
  }

  const currentSrs = user.progress?.srsCards ?? {};
  const newSrs = { ...currentSrs };

  if (Array.isArray(updatedCards)) {
    updatedCards.forEach(card => {
      if (card && card.id) {
        newSrs[card.id] = card;
      }
    });
  }

  const currentLog = user.activityLog ?? {};
  const currentDay: ActivityLogDay = currentLog[todayKey] ?? {
    seconds: 0,
    lessonsCompleted: 0,
    xp: 0,
    exercisesDone: 0,
  };

  const newDay: ActivityLogDay = {
    ...currentDay,
    cardsReviewed: (currentDay.cardsReviewed ?? 0) + Math.max(0, cardsReviewedCount),
  };

  const newLog = pruneActivityLog({
    ...currentLog,
    [todayKey]: newDay,
  }, 400);

  return {
    ...user,
    activityLog: newLog,
    progress: {
      ...user.progress,
      srsCards: newSrs,
    },
    updatedAt: new Date(),
  };
}

/**
 * Garantit que toutes les leçons terminées dans progress.completedLessons ont leurs cartes SRS créées.
 * Si le nombre de cartes n'a pas changé, renvoie EXACTEMENT la même référence progress.
 * Tolère progress ou completedLessons absents (renvoie progress tel quel).
 */
export function ensureCardsForProgress(
  progress: UserProgress,
  todayKey: string
): UserProgress {
  if (!progress || !Array.isArray(progress.completedLessons) || progress.completedLessons.length === 0) {
    return progress;
  }

  const currentSrsCards = progress.srsCards ?? {};
  const newSrsCards = addMissingCards(currentSrsCards, progress.completedLessons, todayKey);

  if (Object.keys(newSrsCards).length === Object.keys(currentSrsCards).length) {
    return progress;
  }

  return {
    ...progress,
    srsCards: newSrsCards,
  };
}

/**
 * Applique l'évaluation d'une seule carte pendant la session (écriture par carte au 1er passage).
 * Remplace la carte dans progress.srsCards, cardsReviewed +1, newCardsIntroduced +1 (si isNewCard),
 * applique pruneActivityLog(..., 400) et updatedAt. Ne mute pas l'entrée.
 */
export function applyCardReviewToUser(
  user: User,
  cardState: CardState,
  isNewCard: boolean,
  todayKey: string
): User {
  if (!user || !cardState || !cardState.id) {
    return user;
  }

  const currentSrs = user.progress?.srsCards ?? {};
  const newSrs = { ...currentSrs, [cardState.id]: cardState };

  const currentLog = user.activityLog ?? {};
  const currentDay: ActivityLogDay = currentLog[todayKey] ?? {
    seconds: 0,
    lessonsCompleted: 0,
    xp: 0,
    exercisesDone: 0,
  };

  const newDay: ActivityLogDay = {
    ...currentDay,
    cardsReviewed: (currentDay.cardsReviewed ?? 0) + 1,
    ...(isNewCard
      ? { newCardsIntroduced: (currentDay.newCardsIntroduced ?? 0) + 1 }
      : (currentDay.newCardsIntroduced !== undefined
        ? { newCardsIntroduced: currentDay.newCardsIntroduced }
        : {})),
  };

  const newLog = pruneActivityLog({
    ...currentLog,
    [todayKey]: newDay,
  }, 400);

  return {
    ...user,
    activityLog: newLog,
    progress: {
      ...user.progress,
      srsCards: newSrs,
    },
    updatedAt: new Date(),
  };
}

/**
 * Outil de test (DEV) : Renvoie un nouvel objet srsCards où toute carte NON nouvelle a dueDate = todayKey.
 * Les cartes nouvelles (jamais révisées) restent inchangées. Ne mute pas l'entrée.
 */
export function makeCardsDue(
  srsCards: Record<string, CardState> | undefined,
  todayKey: string
): Record<string, CardState> {
  if (!srsCards) return {};
  const updated: Record<string, CardState> = {};
  Object.keys(srsCards).forEach(id => {
    const card = srsCards[id];
    if (card) {
      if (!isNew(card)) {
        updated[id] = { ...card, dueDate: todayKey };
      } else {
        updated[id] = card;
      }
    }
  });
  return updated;
}
