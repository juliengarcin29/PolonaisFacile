// ============================================================
// src/utils/srsEngine.ts
// Moteur SRS calendaire pur — Algorithme SM-2
// ============================================================

import { toDateKey } from '@/utils/activityUtils';

export interface CardState {
  id: string;
  ease: number;
  interval: number;
  repetitions: number;
  lapses: number;
  dueDate: string;
  lastReviewedDate?: string;
}

export const INITIAL_EASE = 2.5;
export const MIN_EASE = 1.3;
export const FRAGILE_MAX_INTERVAL = 3;
export const ADVANCED_MIN_INTERVAL = 21;
export const KNOWN_START_INTERVAL = 10;

export const SU = 5;
export const PRESQUE = 3;
export const PAS_SU = 1;
export const CORRECT_AUTO = 4;
export const FAUX_AUTO = 1;

export interface SessionStats {
  correctCount: number;
  incorrectCount: number;
  perfectCount: number;
  accuracy: number;
  averageRating: number;
}

/**
 * Ajoute n jours à une clé de date 'YYYY-MM-DD' en utilisant une heure locale fixe (12:00)
 * pour éviter tout décalage d'heure d'été/hiver.
 */
export function addDaysToKey(key: string, n: number): string {
  const parts = key.split('-');
  const y = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  const d = parseInt(parts[2], 10);

  const dt = new Date(y, m - 1, d, 12, 0, 0);
  dt.setDate(dt.getDate() + n);

  return toDateKey(dt);
}

/**
 * Crée un CardState initial.
 */
export function createCard(id: string, todayKey: string, known: boolean = false): CardState {
  if (known) {
    return {
      id,
      ease: INITIAL_EASE,
      interval: KNOWN_START_INTERVAL,
      repetitions: 2,
      lapses: 0,
      dueDate: addDaysToKey(todayKey, KNOWN_START_INTERVAL),
      lastReviewedDate: undefined,
    };
  }

  return {
    id,
    ease: INITIAL_EASE,
    interval: 0,
    repetitions: 0,
    lapses: 0,
    dueDate: todayKey,
    lastReviewedDate: undefined,
  };
}

/**
 * Indique si la carte est nouvelle (jamais révisée).
 */
export function isNew(state: CardState): boolean {
  return state.repetitions === 0 && !state.lastReviewedDate;
}

/**
 * Calcule le nouvel état SM-2 d'une carte après révision sans muter l'entrée.
 */
export function reviewCard(state: CardState, quality: number, todayKey: string): CardState {
  let ease = state.ease;
  let interval = state.interval;
  let repetitions = state.repetitions;
  let lapses = state.lapses;

  if (quality >= 3) {
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * ease);
    }
    repetitions += 1;
  } else {
    repetitions = 0;
    interval = 1;
    lapses += 1;
  }

  ease = Math.max(
    MIN_EASE,
    ease + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)
  );

  const dueDate = addDaysToKey(todayKey, interval);

  return {
    id: state.id,
    ease,
    interval,
    repetitions,
    lapses,
    dueDate,
    lastReviewedDate: todayKey,
  };
}

/**
 * Indique si une carte est due à la date calendaire todayKey.
 */
export function isDue(state: CardState, todayKey: string): boolean {
  return state.dueDate <= todayKey;
}

/**
 * Renvoie le stade de maîtrise d'une carte d'après son intervalle.
 */
export function getStage(state: CardState): 'fragile' | 'medium' | 'advanced' {
  if (state.interval <= FRAGILE_MAX_INTERVAL) {
    return 'fragile';
  }
  if (state.interval >= ADVANCED_MIN_INTERVAL) {
    return 'advanced';
  }
  return 'medium';
}

/**
 * Indique si un mot est "solide" (intervalle >= 21 ET au moins une révision effectuée).
 */
export function isSolid(state: CardState): boolean {
  return state.interval >= ADVANCED_MIN_INTERVAL && !!state.lastReviewedDate;
}

export const LEARNED_MIN_REPETITIONS = 3;

/**
 * Indique si une carte est "apprise" (non nouvelle et repetitions >= 3).
 */
export function isLearned(state: CardState): boolean {
  return !isNew(state) && state.repetitions >= LEARNED_MIN_REPETITIONS;
}

/**
 * Renvoie une copie triée des cartes par ordre de priorité de révision au jour todayKey.
 */
export function sortByPriority(states: CardState[], todayKey: string): CardState[] {
  return [...states].sort((a, b) => {
    const aDue = isDue(a, todayKey);
    const bDue = isDue(b, todayKey);

    if (aDue && !bDue) return -1;
    if (!aDue && bDue) return 1;

    if (aDue && bDue) {
      // Les deux dues : la plus en retard en premier (dueDate plus petite)
      if (a.dueDate !== b.dueDate) {
        return a.dueDate.localeCompare(b.dueDate);
      }
      // Même retard : intervalle le plus court en premier
      if (a.interval !== b.interval) {
        return a.interval - b.interval;
      }
      return a.id.localeCompare(b.id);
    }

    // Les deux non dues : ordre croissant de dueDate
    if (a.dueDate !== b.dueDate) {
      return a.dueDate.localeCompare(b.dueDate);
    }
    return a.id.localeCompare(b.id);
  });
}

/**
 * Calcule les statistiques d'une session de révision à partir des notes obtenues.
 */
export function computeSessionStats(qualities: number[]): SessionStats {
  if (!Array.isArray(qualities) || qualities.length === 0) {
    return {
      correctCount: 0,
      incorrectCount: 0,
      perfectCount: 0,
      accuracy: 0,
      averageRating: 0,
    };
  }

  let correctCount = 0;
  let incorrectCount = 0;
  let perfectCount = 0;
  let sum = 0;

  qualities.forEach(q => {
    sum += q;
    if (q >= 3) correctCount++;
    else incorrectCount++;
    if (q === 5) perfectCount++;
  });

  const total = qualities.length;
  const accuracy = Math.round((correctCount / total) * 100);
  const averageRating = sum / total;

  return {
    correctCount,
    incorrectCount,
    perfectCount,
    accuracy,
    averageRating,
  };
}

/**
 * Fusionne deux CardState d'un même id (résultat strictement commutatif).
 */
export function mergeCardStates(a: CardState, b: CardState): CardState {
  if (!a) return b;
  if (!b) return a;

  const dateA = a.lastReviewedDate || '';
  const dateB = b.lastReviewedDate || '';

  if (dateA !== dateB) {
    return dateA > dateB ? a : b;
  }

  if (a.repetitions !== b.repetitions) {
    return a.repetitions > b.repetitions ? a : b;
  }

  if (a.interval !== b.interval) {
    return a.interval > b.interval ? a : b;
  }

  if (a.ease !== b.ease) {
    return a.ease > b.ease ? a : b;
  }

  if (a.lapses !== b.lapses) {
    return a.lapses > b.lapses ? a : b;
  }

  if (a.dueDate !== b.dueDate) {
    return a.dueDate > b.dueDate ? a : b;
  }

  const jsonA = JSON.stringify(a);
  const jsonB = JSON.stringify(b);
  if (jsonA !== jsonB) {
    return jsonA > jsonB ? a : b;
  }

  return a;
}

/**
 * Fusionne deux maps de CardState (acceptant les entrées undefined).
 */
export function mergeCardMaps(
  a?: Record<string, CardState>,
  b?: Record<string, CardState>
): Record<string, CardState> {
  const result: Record<string, CardState> = {};

  if (a) {
    Object.keys(a).forEach(k => {
      if (a[k]) result[k] = a[k];
    });
  }

  if (b) {
    Object.keys(b).forEach(k => {
      if (b[k]) {
        result[k] = result[k] ? mergeCardStates(result[k], b[k]) : b[k];
      }
    });
  }

  return result;
}
