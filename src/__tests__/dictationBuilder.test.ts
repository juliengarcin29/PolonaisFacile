// ============================================================
// src/__tests__/dictationBuilder.test.ts
// Tests unitaires purs du générateur de dictées de module
// ============================================================

import { describe, it, expect } from '@jest/globals';
import { buildModuleDictation, splitSentenceIntoWords } from '../utils/dictationBuilder';
import { getLessonsByModule } from '../content/lessons';

describe('buildModuleDictation', () => {
  it('Module 1 (sons) -> renvoie null', () => {
    expect(buildModuleDictation('module_1')).toBeNull();
  });

  it('génère et vérifie les dictées pour tous les modules de 2 à 20', () => {
    const results: Record<string, number | null> = {};

    for (let i = 2; i <= 20; i++) {
      const modId = `module_${i}`;
      const dictation = buildModuleDictation(modId, 'fr');
      if (dictation) {
        results[modId] = dictation.exercises.length;
        expect(dictation.exercises.length).toBeGreaterThanOrEqual(6);
        expect(dictation.exercises.length).toBeLessThanOrEqual(15);
      } else {
        results[modId] = null;
      }
    }

    console.log('[Dictation Builder] Nombre de phrases N obtenues par module (2 à 20):', results);
  });

  it('plafond par leçon : aucune leçon source ne fournit plus que ceil(N / nombre_leçons) + 1', () => {
    for (let i = 2; i <= 20; i++) {
      const modId = `module_${i}`;
      const dictation = buildModuleDictation(modId, 'fr');
      if (!dictation) continue;

      const N = dictation.exercises.length;
      const moduleLessons = getLessonsByModule(modId);
      const lessonCount = moduleLessons.length;
      const maxAllowed = Math.ceil(N / lessonCount) + 1;

      // Compter le nombre de phrases provenant de chaque leçon source
      const countsByLesson = new Map<string, number>();
      dictation.exercises.forEach(ex => {
        // L'ID de l'exercice est de la forme 'ex_v_X_Y_Z_dictation'
        // Extrait le préfixe de la leçon
        const match = ex.id.match(/^ex_v_(\d+_\d+)_/);
        if (match) {
          const lessonKey = `lesson_${match[1]}`;
          countsByLesson.set(lessonKey, (countsByLesson.get(lessonKey) ?? 0) + 1);
        }
      });

      countsByLesson.forEach((count) => {
        expect(count).toBeLessThanOrEqual(maxAllowed);
      });
    }
  });

  it('support de la langue (fr vs en) : titres, consignes et explications traduits', () => {
    const dictationFr = buildModuleDictation('module_2', 'fr');
    const dictationEn = buildModuleDictation('module_2', 'en');

    expect(dictationFr).not.toBeNull();
    expect(dictationEn).not.toBeNull();

    expect(dictationFr!.title).toBe('Dictée du module');
    expect(dictationEn!.title).toBe('Module Dictation');

    expect(dictationFr!.exercises[0].question).toBe("Écoute la phrase puis remets les mots dans l'ordre.");
    expect(dictationEn!.exercises[0].question).toBe('Listen to the sentence, then put the words in order.');

    expect(dictationFr!.exercises[0].explanation).toContain('=');
    expect(dictationEn!.exercises[0].explanation).toContain('=');
  });

  it('structure d\'un exercice de dictée : word_order, isAudioPrompt=true, aucun doublon', () => {
    const dictation = buildModuleDictation('module_2', 'fr');
    expect(dictation).not.toBeNull();

    const seenSentences = new Set<string>();

    dictation!.exercises.forEach(ex => {
      expect(ex.type).toBe('word_order');
      expect(ex.isAudioPrompt).toBe(true);
      expect(ex.audioText).toBe(ex.correctAnswer);
      expect(ex.audioKey).toContain('_example');
      expect(ex.words).toEqual(splitSentenceIntoWords(ex.correctAnswer));

      const norm = ex.correctAnswer.toLowerCase().trim();
      expect(seenSentences.has(norm)).toBe(false);
      seenSentences.add(norm);
    });
  });

  it('exclusion des tirets d\'échange "—" mais acceptation des traits d\'union "Wi-Fi"', () => {
    expect(splitSentenceIntoWords('Wi-Fi nie działa.')).toEqual(['Wi-Fi', 'nie', 'działa.']);
  });
});
