// ============================================================
// src/__tests__/dictationBuilder.test.ts
// Tests unitaires purs du générateur de dictées de module
// ============================================================

import { describe, it, expect } from '@jest/globals';
import { buildModuleDictation, getModuleDictationSize, getEligibleCandidates, splitSentenceIntoWords, buildAvailableWords } from '../utils/dictationBuilder';
import { getExerciseText } from '../utils/contentText';

describe('buildModuleDictation', () => {
  it('Module 1 (sons) -> renvoie null', () => {
    expect(buildModuleDictation('module_1')).toBeNull();
    expect(getModuleDictationSize('module_1')).toBe(0);
  });

  it('génère et vérifie les dictées pour tous les modules de 2 à 20 (N entre 10 et 15)', () => {
    const results: Record<string, number | null> = {};

    for (let i = 2; i <= 20; i++) {
      const modId = `module_${i}`;
      const dictation = buildModuleDictation(modId, 'fr', 12345);
      const size = getModuleDictationSize(modId);

      if (dictation) {
        results[modId] = dictation.exercises.length;
        expect(dictation.exercises.length).toBe(size);
        expect(dictation.exercises.length).toBeGreaterThanOrEqual(10);
        expect(dictation.exercises.length).toBeLessThanOrEqual(15);
      } else {
        results[modId] = null;
        expect(size).toBe(0);
      }
    }

    console.log('[Dictation Builder] Nouveaux N par module (2 à 20):', results);
  });

  it('même graine -> tirage et intrus identiques ; graines différentes -> tirages différents', () => {
    const dict1 = buildModuleDictation('module_2', 'fr', 100);
    const dict2 = buildModuleDictation('module_2', 'fr', 100);
    const dict3 = buildModuleDictation('module_2', 'fr', 999);

    expect(dict1).not.toBeNull();
    expect(dict2).not.toBeNull();
    expect(dict3).not.toBeNull();

    expect(dict1!.exercises.map(e => e.correctAnswer)).toEqual(dict2!.exercises.map(e => e.correctAnswer));
    expect(dict1!.exercises.map(e => e.distractors)).toEqual(dict2!.exercises.map(e => e.distractors));

    expect(dict1!.exercises.map(e => e.correctAnswer)).not.toEqual(dict3!.exercises.map(e => e.correctAnswer));
  });

  it('au moins une phrase par leçon source du chapitre ayant des phrases éligibles', () => {
    const dictation = buildModuleDictation('module_2', 'fr', 42);
    expect(dictation).not.toBeNull();

    const { candidates, sortedLessons } = getEligibleCandidates('module_2');
    const lessonsWithCandidates = new Set(candidates.map(c => c.lessonId));

    const lessonKeysInDictation = new Set<string>();
    dictation!.exercises.forEach(ex => {
      const match = ex.id.match(/^ex_v_(\d+_\d+)_/);
      if (match) {
        lessonKeysInDictation.add(`lesson_${match[1]}`);
      }
    });

    sortedLessons.forEach(lesson => {
      if (lessonsWithCandidates.has(lesson.id)) {
        expect(lessonKeysInDictation.has(lesson.id)).toBe(true);
      }
    });
  });

  it('règles sur les intrus : 2 ou 3 intrus selon la longueur, aucun intrus dans la phrase cible, minuscules sans ponctuation', () => {
    const dictation = buildModuleDictation('module_2', 'fr', 42);
    expect(dictation).not.toBeNull();

    dictation!.exercises.forEach(ex => {
      const wordCount = ex.words?.length ?? 0;
      const expectedDistractorsCount = wordCount <= 4 ? 2 : 3;

      expect(ex.distractors).toBeDefined();
      expect(ex.distractors!.length).toBe(expectedDistractorsCount);

      const targetWordsClean = new Set(ex.words!.map(w => w.toLowerCase().replace(/[.,/#!?$%\^&\*;:\{\}=\-_`~()«»"’'…—–]/g, '')));

      ex.distractors!.forEach(distractor => {
        expect(targetWordsClean.has(distractor.toLowerCase())).toBe(false);
        expect(distractor).toBe(distractor.toLowerCase());
        expect(/[.,/#!?$%\^&\*;:\{\}=\-_`~()«»"’'…—–]/.test(distractor)).toBe(false);
      });
    });
  });

  it('support multilingue : titre, consignes et explications différentes en fr et en', () => {
    const dictFr = buildModuleDictation('module_2', 'fr', 42);
    const dictEn = buildModuleDictation('module_2', 'en', 42);

    expect(dictFr!.title).toBe('Dictée finale');
    expect(dictEn!.title).toBe('Final dictation');

    expect(dictFr!.exercises[0].question).toContain('remets les mots dans l\'ordre');
    expect(dictEn!.exercises[0].question).toContain('put the words in order');

    expect(dictEn!.exercises[0].explanation).not.toBe(dictFr!.exercises[0].explanation);
  });

  it('test d\'intégration app (buildModuleDictation -> getExerciseText) : distractors présents et graines A/B avec ordres différents', () => {
    const lessonSeedA = buildModuleDictation('module_4', 'fr', 1001);
    const lessonSeedB = buildModuleDictation('module_4', 'fr', 2002);

    expect(lessonSeedA).not.toBeNull();
    expect(lessonSeedB).not.toBeNull();

    const exercisesA = (lessonSeedA!.exercises ?? []).map(e => getExerciseText(e, 'fr'));
    const exercisesB = (lessonSeedB!.exercises ?? []).map(e => getExerciseText(e, 'fr'));

    expect(exercisesA.length).toBeGreaterThanOrEqual(10);
    expect(exercisesB.length).toBeGreaterThanOrEqual(10);

    exercisesA.forEach(ex => {
      expect(ex.distractors).toBeDefined();
      const wordCount = ex.words?.length ?? 0;
      const expectedDistractorCount = wordCount <= 4 ? 2 : 3;
      expect(ex.distractors!.length).toBe(expectedDistractorCount);
    });

    const sentencesA = exercisesA.map(e => e.correctAnswer);
    const sentencesB = exercisesB.map(e => e.correctAnswer);
    expect(sentencesA).not.toEqual(sentencesB);
  });

  describe('buildAvailableWords', () => {
    it('(a) avec distractors -> renvoie words + distractors', () => {
      const exWithDistractors = {
        id: 'ex_test_1',
        type: 'word_order' as const,
        question: 'Q',
        correctAnswer: 'A B C',
        words: ['A', 'B', 'C'],
        distractors: ['X', 'Y'],
        xpReward: 1,
      };
      const result = buildAvailableWords(exWithDistractors, () => 0.5);
      expect(result.length).toBe(5);
      expect(result).toContain('A');
      expect(result).toContain('B');
      expect(result).toContain('C');
      expect(result).toContain('X');
      expect(result).toContain('Y');
    });

    it('(b) sans distractors -> renvoie exactement words', () => {
      const exWithoutDistractors = {
        id: 'ex_test_2',
        type: 'word_order' as const,
        question: 'Q',
        correctAnswer: 'A B C',
        words: ['A', 'B', 'C'],
        xpReward: 1,
      };
      const result = buildAvailableWords(exWithoutDistractors, () => 0.5);
      expect(result.length).toBe(3);
      expect(result).toEqual(expect.arrayContaining(['A', 'B', 'C']));
    });
  });
});
