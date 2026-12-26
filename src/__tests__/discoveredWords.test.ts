// ============================================================
// src/__tests__/discoveredWords.test.ts
// Tests unitaires pour countDiscoveredWords et getTotalDiscoverableWords
// ============================================================

import { describe, it, expect } from '@jest/globals';
import { ALL_LOCAL_LESSONS } from '../content/lessons';
import { countDiscoveredWords, getTotalDiscoverableWords } from '../utils/discoveredWords';

describe('discoveredWords', () => {
  it('retourne 0 si aucune leçon n\'est terminée', () => {
    expect(countDiscoveredWords([])).toBe(0);
  });

  it('compte exactement le nombre de cartes de lesson_2_1 relu depuis ALL_LOCAL_LESSONS', () => {
    const lesson21 = ALL_LOCAL_LESSONS.find(l => l.id === 'lesson_2_1');
    const expectedCount = (lesson21?.discoveryItems || []).filter(item => item.itemType !== 'sound').length;

    expect(expectedCount).toBeGreaterThan(0);
    expect(countDiscoveredWords(['lesson_2_1'])).toBe(expectedCount);
  });

  it('ignore les identifiants inconnus', () => {
    expect(countDiscoveredWords(['lesson_unknown_99'])).toBe(0);
  });

  it('ignore les identifiants synthétiques dictation_module_2 et dialogue_module_2', () => {
    expect(countDiscoveredWords(['dictation_module_2', 'dialogue_module_2'])).toBe(0);
  });

  it('retourne 0 pour les leçons du module 1 (cartes sound uniquement)', () => {
    expect(countDiscoveredWords(['lesson_1_1'])).toBe(0);
  });

  it('dédoublonne un identifiant répété deux fois', () => {
    const singleCount = countDiscoveredWords(['lesson_2_1']);
    const doubleCount = countDiscoveredWords(['lesson_2_1', 'lesson_2_1']);

    expect(doubleCount).toBe(singleCount);
  });

  it('le total est supérieur à 700 et égal à la somme recalculée à partir de ALL_LOCAL_LESSONS', () => {
    let recalculatedSum = 0;
    ALL_LOCAL_LESSONS.forEach(lesson => {
      (lesson.discoveryItems || []).forEach(item => {
        if (item.itemType !== 'sound') {
          recalculatedSum++;
        }
      });
    });

    const total = getTotalDiscoverableWords();
    expect(total).toBeGreaterThan(700);
    expect(total).toBe(recalculatedSum);
  });
});
