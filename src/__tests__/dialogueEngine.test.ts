// ============================================================
// src/__tests__/dialogueEngine.test.ts
// Tests unitaires du moteur de jeu de rôle de dialogue
// ============================================================

import { describe, it, expect } from '@jest/globals';
import { shuffleChoicesSeeded, advanceDialogueState, computeStars, computeDialogueResult } from '../utils/dialogueEngine';
import type { LearnerChoice, ModuleDialogueLine } from '../content/dialogues/moduleDialogues';

describe('dialogueEngine', () => {
  const sampleChoices: LearnerChoice[] = [
    { id: 'c1', textPl: 'A', textFr: 'A', isCorrect: true },
    { id: 'c2', textPl: 'B', textFr: 'B', isCorrect: false, whyWrongFr: 'Faux 1' },
    { id: 'c3', textPl: 'C', textFr: 'C', isCorrect: false, whyWrongFr: 'Faux 2' },
  ];

  it('shuffleChoicesSeeded : graines différentes -> ordres déterministes différents', () => {
    const s1 = shuffleChoicesSeeded(sampleChoices, 101);
    const s2 = shuffleChoicesSeeded(sampleChoices, 101);
    const s3 = shuffleChoicesSeeded(sampleChoices, 303);

    expect(s1).toEqual(s2);
    expect(s1.map(c => c.id)).not.toEqual(s3.map(c => c.id));
    expect(s1.length).toBe(3);
    expect(s1.filter(c => c.isCorrect).length).toBe(1);
  });

  it('advanceDialogueState : dialogue finissant par l\'élève', () => {
    const lines: ModuleDialogueLine[] = [
      { id: 'l1', speaker: 'kasia', textPl: 'K1' },
      { id: 'l2', speaker: 'kasia', textPl: 'K2' },
      { id: 'l3', speaker: 'learner', choices: sampleChoices },
    ];

    const res = advanceDialogueState(lines, 0);
    expect(res.kasiaLines.map(l => l.id)).toEqual(['l1', 'l2']);
    expect(res.nextLearnerLineIndex).toBe(2);
    expect(res.newCurrentIndex).toBe(2);
  });

  it('advanceDialogueState : dialogue finissant par Kasia', () => {
    const lines: ModuleDialogueLine[] = [
      { id: 'l1', speaker: 'kasia', textPl: 'K1' },
      { id: 'l2', speaker: 'learner', choices: sampleChoices },
      { id: 'l3', speaker: 'kasia', textPl: 'K2' },
    ];

    const res1 = advanceDialogueState(lines, 0);
    expect(res1.kasiaLines.map(l => l.id)).toEqual(['l1']);
    expect(res1.nextLearnerLineIndex).toBe(1);

    const res2 = advanceDialogueState(lines, 2);
    expect(res2.kasiaLines.map(l => l.id)).toEqual(['l3']);
    expect(res2.nextLearnerLineIndex).toBeNull();
  });

  it('computeStars & computeDialogueResult', () => {
    expect(computeStars(0)).toBe(3);
    expect(computeStars(2)).toBe(2);
    expect(computeStars(3)).toBe(1);

    const res = computeDialogueResult([0, 0, 1, 0, 0]);
    expect(res.score).toBe(4);
    expect(res.total).toBe(5);
    expect(res.stars).toBe(2);
    expect(res.totalErrors).toBe(1);
  });

  it('computeDialogueResult avec tableau d\'erreurs incomplet ou creux : total égal au nombre de tours', () => {
    const sparseErrors = [0];
    const res = computeDialogueResult(sparseErrors, 5);
    expect(res.score).toBe(5);
    expect(res.total).toBe(5);
    expect(res.stars).toBe(3);
    expect(res.isPerfect).toBe(true);

    const sparseWithErr = [0, 2];
    const resErr = computeDialogueResult(sparseWithErr, 5);
    expect(resErr.score).toBe(4);
    expect(resErr.total).toBe(5);
    expect(resErr.stars).toBe(2);
    expect(resErr.totalErrors).toBe(2);
  });
});
