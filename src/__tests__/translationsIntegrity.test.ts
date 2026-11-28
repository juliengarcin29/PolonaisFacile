// ============================================================
// src/__tests__/translationsIntegrity.test.ts
// Test d'intégrité des fichiers de traduction anglaise (en/*.json)
// ============================================================

import { describe, it, expect } from '@jest/globals';
import { ALL_LOCAL_LESSONS } from '../content/lessons';
import { EN_MODULE_BUNDLES, EN_PHONETICS } from '../content/translations/en';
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

  it('chaque bundle ne contient que les clés autorisées (lessons, vocab, exercises)', () => {
    const allowedKeys = new Set(['lessons', 'vocab', 'exercises']);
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

  ALL_LOCAL_LESSONS.forEach(l => {
    lessonsMap.set(l.id, l);

    const fronts = new Set<string>();
    (l.discoveryItems ?? []).forEach(item => {
      vocabMap.set(item.id, item);
      if (item.front) fronts.add(normalizeForMatch(item.front));
    });
    lessonFrontsMap.set(l.id, fronts);

    (l.exercises ?? []).forEach(ex => {
      exercisesMap.set(ex.id, ex);
      exerciseToLessonMap.set(ex.id, l.id);
    });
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

              // Règle : Polonais intouchable
              sourceEx!.options!.forEach((srcOpt, idx) => {
                const isPolish = hasPolishDiacritics(srcOpt) || lessonFronts.has(normalizeForMatch(srcOpt));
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
                  const isPolish = hasPolishDiacritics(srcRight) || lessonFronts.has(normalizeForMatch(srcRight));
                  if (isPolish) {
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
