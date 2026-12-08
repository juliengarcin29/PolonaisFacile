// ============================================================
// src/__tests__/contentText.test.ts
// Tests unitaires de la localisation du contenu pédagogique
// ============================================================

import { describe, it, expect } from '@jest/globals';
import {
  normalizeContentLang,
  getModuleIdFromId,
  resolveVocab,
  resolveExercise,
  resolveLesson,
} from '../utils/contentText';
import type { VocabItem, Exercise, Lesson } from '../types';
import type { ModuleBundle } from '../content/translations/en';

describe('normalizeContentLang', () => {
  it('fr-FR -> fr', () => expect(normalizeContentLang('fr-FR')).toBe('fr'));
  it('en-US -> en', () => expect(normalizeContentLang('en-US')).toBe('en'));
  it('langue inconnue (es) -> fr (fallback)', () => expect(normalizeContentLang('es')).toBe('fr'));
  it('undefined -> fr', () => expect(normalizeContentLang(undefined)).toBe('fr'));
});

describe('getModuleIdFromId', () => {
  it('v_19_1_01 -> module_19', () => expect(getModuleIdFromId('v_19_1_01')).toBe('module_19'));
  it('ex_2_1_03 -> module_2', () => expect(getModuleIdFromId('ex_2_1_03')).toBe('module_2'));
  it('lesson_18_3 -> module_18', () => expect(getModuleIdFromId('lesson_18_3')).toBe('module_18'));
  it('module_5 -> module_5', () => expect(getModuleIdFromId('module_5')).toBe('module_5'));
});

describe('resolveVocab & Phonétiques', () => {
  const item: VocabItem = {
    id: 'v_19_1_03',
    moduleId: 'module_19',
    itemType: 'word',
    order: 3,
    front: 'ciepło',
    back: 'tiède, doux',
    phonetic: 'tchiè-pwo',
    emoji: '🙂',
    examplePl: 'Jest ciepło.',
    exampleFr: 'Il fait doux.',
    tags: ['meteo'],
    isPremium: false,
  };

  it('langue fr -> renvoie l\'item original inchangé', () => {
    expect(resolveVocab(item, 'fr')).toBe(item);
  });

  it('langue en avec traduction -> remplace back et exampleFr', () => {
    const bundle: ModuleBundle = {
      vocab: {
        v_19_1_03: {
          back: 'warm, mild',
          exampleFr: 'It is mild.',
        },
      },
    };
    const res = resolveVocab(item, 'en', bundle);
    expect(res.back).toBe('warm, mild');
    expect(res.exampleFr).toBe('It is mild.');
  });

  it('phonétique en : pas de fallback sur la phonétique française (chaîne vide \'\')', () => {
    const res = resolveVocab(item, 'en', {});
    expect(res.phonetic).toBe('');
    expect(res.ipa).toBeUndefined();
  });

  it('phonétique en avec dictionnaire lisible -> affichée sans crochets', () => {
    const phoneticsDict = { v_19_1_03: 'tsye-pwo' };
    const res = resolveVocab(item, 'en', {}, phoneticsDict);
    expect(res.phonetic).toBe('tsye-pwo');
  });

  it('phonétique en avec dictionnaire IPA -> ipa affichée entre crochets', () => {
    const ipaDict = { v_19_1_03: 'dʑɛŋˈkujɛ' };
    const res = resolveVocab(item, 'en', {}, {}, ipaDict);
    expect(res.ipa).toBe('[dʑɛŋˈkujɛ]');
  });

  it('endingNote : la traduction conserve l\'équilibre des accolades', () => {
    const itemWithNote: VocabItem = {
      ...item,
      endingNote: 'Saison : l\'instrumental seul\nwiosna → wiosn{ą}',
    };
    const bundle: ModuleBundle = {
      vocab: {
        v_19_1_03: {
          endingNote: 'Season: instrumental only\nwiosna → wiosn{ą}',
        },
      },
    };
    const res = resolveVocab(itemWithNote, 'en', bundle);
    const countOpen = (res.endingNote?.match(/\{/g) || []).length;
    const countClose = (res.endingNote?.match(/\}/g) || []).length;
    expect(countOpen).toBe(countClose);
  });
});

describe('resolveExercise & Garantie d\'index sur correctAnswer', () => {
  const exercise: Exercise = {
    id: 'ex_19_1_01',
    type: 'multiple_choice',
    question: 'Que veut dire « ciepło » ?',
    correctAnswer: 'tiède, doux',
    options: ['chaud', 'tiède, doux', 'il neige'],
    explanation: 'ciepło = tiède, doux.',
    xpReward: 10,
  };

  it('traduit options et dérive correctAnswer par l\'index exact', () => {
    const bundle: ModuleBundle = {
      exercises: {
        ex_19_1_01: {
          question: 'What does « ciepło » mean?',
          options: ['hot', 'warm, mild', 'it is snowing'],
          explanation: 'ciepło = warm, mild.',
        },
      },
    };
    const res = resolveExercise(exercise, 'en', bundle);
    expect(res.question).toBe('What does « ciepło » mean?');
    expect(res.options).toEqual(['hot', 'warm, mild', 'it is snowing']);
    expect(res.correctAnswer).toBe('warm, mild');
    expect(res.options?.includes(res.correctAnswer)).toBe(true);
  });

  it('si la longueur des options traduites diffère -> fallback FR complet (tout ou rien)', () => {
    const bundleIncomplet: ModuleBundle = {
      exercises: {
        ex_19_1_01: {
          options: ['hot', 'warm, mild'], // 2 au lieu de 3 !
        },
      },
    };
    const res = resolveExercise(exercise, 'en', bundleIncomplet);
    expect(res.options).toEqual(['chaud', 'tiède, doux', 'il neige']);
    expect(res.correctAnswer).toBe('tiède, doux');
  });

  it('matching exercise -> traduit seulement la partie droite (right) si la longueur correspond', () => {
    const matchingEx: Exercise = {
      id: 'ex_19_1_02',
      type: 'matching',
      question: 'Associe chaque mot polonais à sa traduction.',
      correctAnswer: 'correct',
      pairs: [
        { left: 'pogoda', right: 'météo, temps' },
        { left: 'zimno', right: 'froid' },
      ],
      explanation: 'Explication FR',
      xpReward: 15,
    };
    const bundle: ModuleBundle = {
      exercises: {
        ex_19_1_02: {
          question: 'Match each Polish word with its translation.',
          pairs: [
            { right: 'weather' },
            { right: 'cold' },
          ],
        },
      },
    };
    const res = resolveExercise(matchingEx, 'en', bundle);
    expect(res.question).toBe('Match each Polish word with its translation.');
    expect(res.pairs?.[0].left).toBe('pogoda');
    expect(res.pairs?.[0].right).toBe('weather');
    expect(res.pairs?.[1].left).toBe('zimno');
    expect(res.pairs?.[1].right).toBe('cold');
  });

  it('dictation exercise -> conserve les champs distractors, isAudioPrompt, audioText et audioKey', () => {
    const dictationEx: Exercise = {
      id: 'ex_v_2_1_01_dictation',
      type: 'word_order',
      question: 'Écoute, puis remets les mots dans l\'ordre (attention aux intrus !)',
      correctAnswer: 'Dzień dobry.',
      words: ['Dzień', 'dobry.'],
      distractors: ['woda', 'kawa'],
      isAudioPrompt: true,
      audioText: 'Dzień dobry.',
      audioKey: 'v_2_1_01_example',
      explanation: 'Dzień dobry. = Good morning.',
      xpReward: 1,
    };
    const res = resolveExercise(dictationEx, 'en');
    expect(res.distractors).toEqual(['woda', 'kawa']);
    expect(res.isAudioPrompt).toBe(true);
    expect(res.audioText).toBe('Dzień dobry.');
    expect(res.audioKey).toBe('v_2_1_01_example');
    expect(res.explanation).toBe('Dzień dobry. = Good morning.');
  });
});

describe('resolveLesson', () => {
  const lesson: Lesson = {
    id: 'lesson_19_1',
    moduleId: 'module_19',
    title: 'La météo',
    description: 'Parler du temps qu\'il fait.',
    type: 'vocabulary',
    difficulty: 'A1+',
    order: 1,
    xpReward: 50,
    estimatedMinutes: 3,
    isPremium: false,
    tags: ['meteo'],
    exercises: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  it('langue fr -> renvoie la leçon originale inchangée', () => {
    expect(resolveLesson(lesson, 'fr')).toBe(lesson);
  });

  it('langue en -> traduit le titre et la description', () => {
    const bundle: ModuleBundle = {
      lessons: {
        lesson_19_1: {
          title: 'Weather',
          description: 'Talking about the weather.',
        },
      },
    };
    const res = resolveLesson(lesson, 'en', bundle);
    expect(res.title).toBe('Weather');
    expect(res.description).toBe('Talking about the weather.');
  });
});
