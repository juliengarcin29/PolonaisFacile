// ============================================================
// src/utils/dialogueEngine.ts
// Fonctions pures pour le moteur de jeu de rôle de dialogue
// ============================================================

import type { LearnerChoice, ModuleDialogueLine } from '@/content/dialogues/moduleDialogues';

/**
 * PRNG déterministe Mulberry32
 */
function mulberry32(a: number) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Mélange les 3 choix de l'élève de manière déterministe avec une graine PRNG.
 * Garantit que la bonne réponse est conservée et que l'ordre reste stable.
 */
export function shuffleChoicesSeeded(choices: LearnerChoice[], seed: number): LearnerChoice[] {
  if (!choices || choices.length === 0) return [];
  const prng = mulberry32(seed);
  const result = [...choices];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(prng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export interface DialogueAdvanceResult {
  kasiaLines: ModuleDialogueLine[];
  nextLearnerLineIndex: number | null; // Index de la ligne de l'élève attendant les choix, ou null si fin
  newCurrentIndex: number; // Nouvel index d'avancement dans dialogue.lines
}

/**
 * Avance l'état de la conversation depuis startIndex :
 * Récolte toutes les répliques consécutives de Kasia jusqu'au prochain tour de l'élève (ou la fin).
 */
export function advanceDialogueState(
  lines: ModuleDialogueLine[],
  startIndex: number
): DialogueAdvanceResult {
  const kasiaLines: ModuleDialogueLine[] = [];
  let idx = startIndex;

  while (idx < lines.length) {
    const line = lines[idx];
    if (line.speaker === 'kasia') {
      kasiaLines.push(line);
      idx++;
    } else if (line.speaker === 'learner') {
      return {
        kasiaLines,
        nextLearnerLineIndex: idx,
        newCurrentIndex: idx,
      };
    }
  }

  return {
    kasiaLines,
    nextLearnerLineIndex: null,
    newCurrentIndex: idx,
  };
}

/**
 * Calcule le nombre d'étoiles (1 à 3) selon le nombre total d'erreurs commises.
 * 0 erreur = 3 étoiles, 1-2 erreurs = 2 étoiles, 3+ erreurs = 1 étoile.
 */
export function computeStars(totalErrors: number): number {
  if (totalErrors <= 0) return 3;
  if (totalErrors <= 2) return 2;
  return 1;
}

/**
 * Calcule le résultat d'un dialogue à partir du tableau des erreurs par tour et du nombre total de tours de l'élève.
 */
export function computeDialogueResult(errorsPerTurn: number[], totalTurns?: number): {
  score: number;
  total: number;
  stars: number;
  isPerfect: boolean;
  totalErrors: number;
} {
  const total = totalTurns ?? errorsPerTurn.length;
  if (total === 0) {
    return { score: 0, total: 0, stars: 1, isPerfect: false, totalErrors: 0 };
  }

  let score = 0;
  let totalErrors = 0;

  for (let i = 0; i < total; i++) {
    const errCount = errorsPerTurn[i] ?? 0;
    if (errCount === 0) {
      score++;
    }
    totalErrors += errCount;
  }

  const stars = computeStars(totalErrors);
  const isPerfect = totalErrors === 0;

  return {
    score,
    total,
    stars,
    isPerfect,
    totalErrors,
  };
}
