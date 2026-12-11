// ============================================================
// src/__tests__/translationsIntegrity.test.ts
// Test d'intégrité des fichiers de traduction anglaise (en/*.json)
// ============================================================

import { describe, it, expect } from '@jest/globals';
import { ALL_LOCAL_LESSONS } from '../content/lessons';
import { EN_MODULE_BUNDLES, EN_PHONETICS, EN_IPA } from '../content/translations/en';
import type { Lesson, VocabItem, Exercise } from '../types';

function extractBracedTokens(str: string): string[] {
  const matches = str.match(/\{([^}]+)\}/g) || [];
  return matches.map(m => m.slice(1, -1));
}

function hasPolishDiacritics(str: string): boolean {
  return /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/.test(str);
}

function normalizeForMatch(str: string): string {
  return str
    .toLowerCase()
    .replace(/\.\.\./g, '')
    .replace(/…/g, '')
    .replace(/[.,/#!?$%\^&\*;:\{\}=\-_`~()«»"']/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

describe('Test d\'intégrité des traductions anglaises (EN_MODULE_BUNDLES)', () => {
  // Tests inconditionnels
  it('contient exactement 20 modules enregistrés (module_1 à module_20)', () => {
    const keys = Object.keys(EN_MODULE_BUNDLES);
    expect(keys.length).toBe(20);
    for (let i = 1; i <= 20; i++) {
      expect(EN_MODULE_BUNDLES[`module_${i}`]).toBeDefined();
    }
  });

  it('chaque bundle ne contient que les clés autorisées (lessons, vocab, exercises, dialogues)', () => {
    const allowedKeys = new Set(['lessons', 'vocab', 'exercises', 'dialogues']);
    Object.values(EN_MODULE_BUNDLES).forEach(bundle => {
      Object.keys(bundle).forEach(k => {
        expect(allowedKeys.has(k)).toBe(true);
      });
    });
  });

  it('EN_PHONETICS est défini comme un objet', () => {
    expect(typeof EN_PHONETICS).toBe('object');
  });

  // Construction des maps via forEach
  const lessonsMap = new Map<string, Lesson>();
  const vocabMap = new Map<string, VocabItem>();
  const exercisesMap = new Map<string, Exercise>();
  const exerciseToLessonMap = new Map<string, string>();
  const lessonFrontsMap = new Map<string, Set<string>>();
  const lessonBacksMap = new Map<string, Set<string>>();

  ALL_LOCAL_LESSONS.forEach(l => {
    lessonsMap.set(l.id, l);

    const fronts = new Set<string>();
    const backs = new Set<string>();
    (l.discoveryItems ?? []).forEach(item => {
      vocabMap.set(item.id, item);
      if (item.front) fronts.add(normalizeForMatch(item.front));
      if (item.back) backs.add(normalizeForMatch(item.back));
    });
    lessonFrontsMap.set(l.id, fronts);
    lessonBacksMap.set(l.id, backs);

    (l.exercises ?? []).forEach(ex => {
      exercisesMap.set(ex.id, ex);
      exerciseToLessonMap.set(ex.id, l.id);
    });
  });

  it('chaque ID dans EN_PHONETICS existe dans ALL_LOCAL_LESSONS et n\'est pas de type sound', () => {
    Object.keys(EN_PHONETICS).forEach(id => {
      const vocab = vocabMap.get(id);
      expect(vocab).toBeDefined();
      expect(vocab?.itemType).not.toBe('sound');
    });
  });

  it('chaque item hors sound de ALL_LOCAL_LESSONS a une entrée dans EN_PHONETICS', () => {
    const missingPhonetics: string[] = [];
    vocabMap.forEach((vocab, id) => {
      if (vocab.itemType !== 'sound' && !EN_PHONETICS[id]) {
        missingPhonetics.push(id);
      }
    });
    if (missingPhonetics.length > 0) {
      console.log(`[Phonetics completeness check] ${missingPhonetics.length} ID(s) manquant(s) dans EN_PHONETICS:`, missingPhonetics);
    }
    expect(missingPhonetics).toEqual([]);
  });

  it('EN_IPA est défini comme un objet et chaque ID existe dans ALL_LOCAL_LESSONS', () => {
    expect(typeof EN_IPA).toBe('object');
    Object.keys(EN_IPA).forEach(id => {
      const vocab = vocabMap.get(id);
      expect(vocab).toBeDefined();
    });
  });

  it('chaque item de ALL_LOCAL_LESSONS (sons compris) a une entrée dans EN_IPA', () => {
    const missingIpa: string[] = [];
    vocabMap.forEach((vocab, id) => {
      if (!EN_IPA[id]) {
        missingIpa.push(id);
      }
    });
    if (missingIpa.length > 0) {
      console.log(`[IPA completeness check] ${missingIpa.length} ID(s) manquant(s) dans EN_IPA:`, missingIpa);
    }
    expect(missingIpa).toEqual([]);
  });

  Object.entries(EN_MODULE_BUNDLES).forEach(([modId, bundle]) => {
    describe(`Module ${modId}`, () => {
      if (bundle.lessons) {
        Object.entries(bundle.lessons).forEach(([lessonId, trans]) => {
          it(`leçon ${lessonId} existe et est valide`, () => {
            const sourceLesson = lessonsMap.get(lessonId);
            expect(sourceLesson).toBeDefined();

            if (trans.title !== undefined) {
              expect(trans.title.trim()).not.toBe('');
            }
            if (trans.description !== undefined) {
              expect(trans.description.trim()).not.toBe('');
            }
          });
        });
      }

      if (bundle.vocab) {
        Object.entries(bundle.vocab).forEach(([vocabId, trans]) => {
          it(`vocab ${vocabId} existe et est valide`, () => {
            const sourceVocab = vocabMap.get(vocabId);
            expect(sourceVocab).toBeDefined();

            if (trans.back !== undefined) {
              expect(trans.back.trim()).not.toBe('');
            }
            if (trans.exampleFr !== undefined) {
              expect(trans.exampleFr.trim()).not.toBe('');
            }

            // Règle : Un item de type 'sound' n'a pas de endingNote traduit
            if (sourceVocab?.itemType === 'sound') {
              expect(trans.endingNote).toBeUndefined();
            }

            if (trans.endingNote !== undefined) {
              expect(trans.endingNote.trim()).not.toBe('');
              const sourceNote = sourceVocab?.endingNote ?? '';

              const openCount = (trans.endingNote.match(/\{/g) || []).length;
              const closeCount = (trans.endingNote.match(/\}/g) || []).length;
              expect(openCount).toBe(closeCount);

              const sourceLines = sourceNote.split('\n');
              const transLines = trans.endingNote.split('\n');
              expect(transLines.length).toBe(sourceLines.length);

              const sourceTokens = extractBracedTokens(sourceNote);
              const transTokens = extractBracedTokens(trans.endingNote);
              expect(transTokens).toEqual(sourceTokens);
            }
          });
        });
      }

      if (bundle.exercises) {
        Object.entries(bundle.exercises).forEach(([exId, trans]) => {
          it(`exercice ${exId} existe et est valide`, () => {
            const sourceEx = exercisesMap.get(exId);
            expect(sourceEx).toBeDefined();

            if (trans.question !== undefined) {
              expect(trans.question.trim()).not.toBe('');
            }
            if (trans.explanation !== undefined) {
              expect(trans.explanation.trim()).not.toBe('');
            }

            const lessonId = exerciseToLessonMap.get(sourceEx!.id);
            const lessonFronts = lessonId ? (lessonFrontsMap.get(lessonId) ?? new Set()) : new Set();
            const lessonBacks = lessonId ? (lessonBacksMap.get(lessonId) ?? new Set()) : new Set();

            if (trans.options !== undefined) {
              expect(sourceEx?.options).toBeDefined();
              expect(trans.options.length).toBe(sourceEx!.options!.length);

              trans.options.forEach(opt => expect(opt.trim()).not.toBe(''));
              const uniqueOptions = new Set(trans.options);
              expect(uniqueOptions.size).toBe(trans.options.length);

              const correctIdx = sourceEx!.options!.indexOf(sourceEx!.correctAnswer);
              if (correctIdx !== -1) {
                const derivedCorrect = trans.options[correctIdx];
                expect(derivedCorrect).toBeDefined();
                expect(trans.options.includes(derivedCorrect)).toBe(true);
              }

              // Règle : Polonais intouchable sur options
              sourceEx!.options!.forEach((srcOpt, idx) => {
                const normOpt = normalizeForMatch(srcOpt);
                const isPolish = hasPolishDiacritics(srcOpt) || (lessonFronts.has(normOpt) && !lessonBacks.has(normOpt));
                if (isPolish) {
                  expect(trans.options![idx]).toBe(srcOpt);
                }
              });
            }

            if (trans.pairs !== undefined) {
              expect(sourceEx?.pairs).toBeDefined();
              expect(trans.pairs.length).toBe(sourceEx!.pairs!.length);

              const rightsList: string[] = [];
              trans.pairs.forEach((p, idx) => {
                if (p.right !== undefined) {
                  expect(p.right.trim()).not.toBe('');
                  rightsList.push(p.right);

                  // Règle : Polonais intouchable sur pairs.right
                  const srcRight = sourceEx!.pairs![idx].right;
                  const normRight = normalizeForMatch(srcRight);
                  const isPolishRight = hasPolishDiacritics(srcRight) || (lessonFronts.has(normRight) && !lessonBacks.has(normRight));
                  if (isPolishRight) {
                    expect(p.right).toBe(srcRight);
                  }
                }
              });

              if (rightsList.length > 0) {
                const uniqueRights = new Set(rightsList);
                expect(uniqueRights.size).toBe(rightsList.length);
              }
            }
          });
        });
      }
    });
  });
});
