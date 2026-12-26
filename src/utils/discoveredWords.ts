// ============================================================
// src/utils/discoveredWords.ts
// Calcul pur du nombre de mots/cartes de vocabulaire découverts
// ============================================================

import { ALL_LOCAL_LESSONS } from '@/content/lessons';

/**
 * Table pré-calculée une seule fois au chargement du module :
 * lesson_id -> nombre de cartes de discoveryItems dont itemType !== 'sound'
 */
const LESSON_DISCOVERABLE_WORDS_MAP: Record<string, number> = {};

let totalDiscoverableWordsSum = 0;

ALL_LOCAL_LESSONS.forEach(lesson => {
  let countForLesson = 0;
  (lesson.discoveryItems || []).forEach(item => {
    if (item.itemType !== 'sound') {
      countForLesson++;
    }
  });
  if (countForLesson > 0) {
    LESSON_DISCOVERABLE_WORDS_MAP[lesson.id] = countForLesson;
    totalDiscoverableWordsSum += countForLesson;
  }
});

/**
 * Compte le nombre total de mots découverts à partir de la liste des leçons complétées.
 * Dédoublonne les identifiants reçus et ignore les identifiants inconnus ou synthétiques.
 */
export function countDiscoveredWords(completedLessonIds: string[] = []): number {
  if (!Array.isArray(completedLessonIds) || completedLessonIds.length === 0) {
    return 0;
  }

  const uniqueIds = Array.from(new Set(completedLessonIds));
  let total = 0;

  uniqueIds.forEach(id => {
    const count = LESSON_DISCOVERABLE_WORDS_MAP[id];
    if (typeof count === 'number') {
      total += count;
    }
  });

  return total;
}

/**
 * Renvoie le nombre total général de mots découvrables dans toute l'application.
 */
export function getTotalDiscoverableWords(): number {
  return totalDiscoverableWordsSum;
}
