// ============================================================
// src/__tests__/srsData.test.ts
// Tests unitaires complets pour srsData.ts et la gestion des données SRS
// ============================================================

import { describe, it, expect } from '@jest/globals';
import type { User, UserProgress, ActivityLogDay } from '../types';
import { ALL_LOCAL_LESSONS } from '../content/lessons';
import { CardState, createCard, reviewCard, SU } from '../utils/srsEngine';
import { getLessonCardIds, addMissingCards, applyReviewSessionToUser, ensureCardsForProgress, applyCardReviewToUser, makeCardsDue } from '../utils/srsData';
import { mergeActivityLogs, computeStreak } from '../utils/activityUtils';
import { mergeUsers } from '../utils/userMerge';

describe('srsData — getLessonCardIds', () => {
  it('lesson_2_1 donne autant d\'ids que ses cartes non-sound', () => {
    const lesson21 = ALL_LOCAL_LESSONS.find(l => l.id === 'lesson_2_1');
    const expectedIds = (lesson21?.discoveryItems || [])
      .filter(item => item.itemType !== 'sound')
      .map(item => item.id);

    const ids = getLessonCardIds('lesson_2_1');
    expect(ids).toEqual(expectedIds);
    expect(ids.length).toBeGreaterThan(0);
  });

  it('retourne [] pour les cas spéciaux (module 1, inconnue, dictée, dialogue)', () => {
    expect(getLessonCardIds('lesson_1_1')).toEqual([]);
    expect(getLessonCardIds('lesson_inconnue')).toEqual([]);
    expect(getLessonCardIds('dictation_module_2')).toEqual([]);
    expect(getLessonCardIds('dialogue_module_2')).toEqual([]);
  });

  it('total sur toutes les leçons = 735 et aucun id en double', () => {
    const allIds: string[] = [];
    ALL_LOCAL_LESSONS.forEach(lesson => {
      const ids = getLessonCardIds(lesson.id);
      allIds.push(...ids);
    });

    expect(allIds.length).toBe(735);
    const uniqueIds = new Set(allIds);
    expect(uniqueIds.size).toBe(735);
  });
});

describe('srsData — addMissingCards', () => {
  it('crée les cartes pour 2 leçons', () => {
    const cards = addMissingCards(undefined, ['lesson_2_1', 'lesson_2_2'], '2026-06-01');
    const l1Count = getLessonCardIds('lesson_2_1').length;
    const l2Count = getLessonCardIds('lesson_2_2').length;

    expect(Object.keys(cards).length).toBe(l1Count + l2Count);
  });

  it('idempotence : appeler deux fois donne le même résultat', () => {
    const c1 = addMissingCards(undefined, ['lesson_2_1'], '2026-06-01');
    const c2 = addMissingCards(c1, ['lesson_2_1'], '2026-06-01');

    expect(c2).toEqual(c1);
  });

  it('une carte déjà révisée n\'est jamais écrasée', () => {
    let initial = addMissingCards(undefined, ['lesson_2_1'], '2026-06-01');
    const cardId = Object.keys(initial)[0];

    // Modifier la carte pour simuler une révision
    initial[cardId] = reviewCard(initial[cardId], SU, '2026-06-01');
    const reviewedState = { ...initial[cardId] };

    const updated = addMissingCards(initial, ['lesson_2_1'], '2026-06-05');
    expect(updated[cardId]).toEqual(reviewedState);
  });

  it('accepte existing undefined et doublons dans lessonIds', () => {
    const cards = addMissingCards(undefined, ['lesson_2_1', 'lesson_2_1', 'lesson_2_1'], '2026-06-01');
    const l1Count = getLessonCardIds('lesson_2_1').length;
    expect(Object.keys(cards).length).toBe(l1Count);
  });

  it('ne mute pas ses entrées (Object.freeze)', () => {
    const existing: Record<string, CardState> = Object.freeze({
      existing_card: createCard('existing_card', '2026-06-01', false)
    });

    const result = addMissingCards(existing, ['lesson_2_1'], '2026-06-01');
    expect(result).not.toBe(existing);
    expect(result.existing_card).toBeDefined();
  });

  it('rattrapage d\'un profil ancien : 5 leçons terminées sans srsCards crée le bon nombre de cartes', () => {
    const lessons = ['lesson_2_1', 'lesson_2_2', 'lesson_2_3', 'lesson_2_4', 'lesson_2_5'];
    let totalExpected = 0;
    lessons.forEach(id => {
      totalExpected += getLessonCardIds(id).length;
    });

    const srsCards = addMissingCards(undefined, lessons, '2026-06-01');
    expect(Object.keys(srsCards).length).toBe(totalExpected);
  });
});

describe('srsData — applyReviewSessionToUser', () => {
  const makeUser = (overrides = {}): User => ({
    id: 'u1',
    email: 'test@example.com',
    displayName: 'Test',
    photoURL: null,
    level: 1,
    xp: 100,
    xpToNextLevel: 100,
    streak: 1,
    longestStreak: 1,
    hearts: 5,
    maxHearts: 5,
    premium: false,
    premiumExpiresAt: null,
    language: 'fr',
    targetLanguage: 'pl',
    progress: {
      completedLessons: ['lesson_2_1'],
      completedModules: [],
      completedQuizzes: [],
      masteredFlashcards: [],
      totalXpEarned: 100,
      totalLessonsCompleted: 1,
      totalTimeSpent: 300,
    },
    achievements: [],
    dailyGoal: 10,
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
    lastLoginAt: new Date('2026-01-01'),
    ...overrides,
  });

  it('somme cardsReviewedCount sur deux appels le même jour', () => {
    const user0 = makeUser();
    const c1 = createCard('v_2_1_01', '2026-06-01');

    const u1 = applyReviewSessionToUser(user0, [c1], 5, '2026-06-01');
    expect(u1.activityLog?.['2026-06-01']?.cardsReviewed).toBe(5);

    const u2 = applyReviewSessionToUser(u1, [c1], 3, '2026-06-01');
    expect(u2.activityLog?.['2026-06-01']?.cardsReviewed).toBe(8);
  });

  it('deux jours différents', () => {
    const user0 = makeUser();
    const c1 = createCard('v_2_1_01', '2026-06-01');

    const u1 = applyReviewSessionToUser(user0, [c1], 5, '2026-06-01');
    const u2 = applyReviewSessionToUser(u1, [c1], 4, '2026-06-02');

    expect(u2.activityLog?.['2026-06-01']?.cardsReviewed).toBe(5);
    expect(u2.activityLog?.['2026-06-02']?.cardsReviewed).toBe(4);
  });

  it('remplace par ID les cartes mises à jour', () => {
    const user0 = makeUser();
    const c1 = createCard('v_2_1_01', '2026-06-01');
    const u1 = applyReviewSessionToUser(user0, [c1], 1, '2026-06-01');

    const c1Reviewed = reviewCard(c1, SU, '2026-06-01');
    const u2 = applyReviewSessionToUser(u1, [c1Reviewed], 1, '2026-06-01');

    expect(u2.progress.srsCards?.['v_2_1_01']?.interval).toBe(1);
    expect(u2.progress.srsCards?.['v_2_1_01']?.repetitions).toBe(1);
  });

  it('garde XP inchangé et conserve les autres champs du jour', () => {
    const user0 = makeUser({
      activityLog: {
        '2026-06-01': { seconds: 120, lessonsCompleted: 1, xp: 50, exercisesDone: 10 }
      }
    });

    const u1 = applyReviewSessionToUser(user0, [], 5, '2026-06-01');
    expect(u1.xp).toBe(100); // XP utilisateur inchangé
    expect(u1.activityLog?.['2026-06-01']).toEqual({
      seconds: 120,
      lessonsCompleted: 1,
      xp: 50,
      exercisesDone: 10,
      cardsReviewed: 5,
    });
  });

  it('gère un profil sans srsCards ni activityLog', () => {
    const userBare = makeUser({ activityLog: undefined });
    delete (userBare.progress as any).srsCards;

    const c1 = createCard('v_2_1_01', '2026-06-01');
    const u1 = applyReviewSessionToUser(userBare, [c1], 2, '2026-06-01');

    expect(u1.progress.srsCards?.['v_2_1_01']).toBeDefined();
    expect(u1.activityLog?.['2026-06-01']?.cardsReviewed).toBe(2);
  });

  it('renvoie user inchangé si liste vide et cardsReviewedCount <= 0', () => {
    const user0 = makeUser();
    const u1 = applyReviewSessionToUser(user0, [], 0, '2026-06-01');
    expect(u1).toBe(user0);
  });

  it('ne mute pas l\'utilisateur en entrée (Object.freeze)', () => {
    const frozen = Object.freeze(makeUser());
    const u1 = applyReviewSessionToUser(frozen, [createCard('v1', '2026-06-01')], 1, '2026-06-01');

    expect(u1).not.toBe(frozen);
  });
});

describe('srsData — mergeUsers avec srsCards', () => {
  const makeUser = (id: string, srsCards?: Record<string, CardState>): User => ({
    id,
    email: 'a@b.com',
    displayName: 'A',
    photoURL: null,
    level: 1,
    xp: 100,
    xpToNextLevel: 100,
    streak: 1,
    longestStreak: 1,
    hearts: 5,
    maxHearts: 5,
    premium: false,
    premiumExpiresAt: null,
    language: 'fr',
    targetLanguage: 'pl',
    progress: {
      completedLessons: [],
      completedModules: [],
      completedQuizzes: [],
      masteredFlashcards: [],
      totalXpEarned: 100,
      totalLessonsCompleted: 0,
      totalTimeSpent: 0,
      ...(srsCards ? { srsCards } : {}),
    },
    achievements: [],
    dailyGoal: 10,
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
    lastLoginAt: new Date('2026-01-01'),
  });

  it('fusionne les srsCards des deux côtés', () => {
    const u1 = makeUser('u1', {
      a: { id: 'a', ease: 2.5, interval: 1, repetitions: 1, lapses: 0, dueDate: '2026-06-02', lastReviewedDate: '2026-06-01' }
    });
    const u2 = makeUser('u1', {
      b: { id: 'b', ease: 2.5, interval: 6, repetitions: 2, lapses: 0, dueDate: '2026-06-08', lastReviewedDate: '2026-06-02' }
    });

    const merged = mergeUsers(u1, u2);
    expect(merged.progress.srsCards?.a).toBeDefined();
    expect(merged.progress.srsCards?.b).toBeDefined();
  });

  it('fusionne srsCards d\'un seul côté', () => {
    const u1 = makeUser('u1', {
      a: { id: 'a', ease: 2.5, interval: 1, repetitions: 1, lapses: 0, dueDate: '2026-06-02', lastReviewedDate: '2026-06-01' }
    });
    const u2 = makeUser('u1', undefined);

    const merged = mergeUsers(u1, u2);
    expect(merged.progress.srsCards?.a).toBeDefined();
  });

  it('ne contient pas la clé srsCards si ni u1 ni u2 ne l\'ont', () => {
    const u1 = makeUser('u1', undefined);
    const u2 = makeUser('u1', undefined);

    const merged = mergeUsers(u1, u2);
    expect(Object.prototype.hasOwnProperty.call(merged.progress, 'srsCards')).toBe(false);
  });
});

describe('srsData — mergeActivityLogs avec cardsReviewed', () => {
  it('fusionne cardsReviewed en maximum', () => {
    const logA = { '2026-06-01': { seconds: 10, lessonsCompleted: 1, xp: 10, exercisesDone: 2, cardsReviewed: 5 } };
    const logB = { '2026-06-01': { seconds: 20, lessonsCompleted: 1, xp: 10, exercisesDone: 2, cardsReviewed: 10 } };

    const merged = mergeActivityLogs(logA, logB);
    expect(merged['2026-06-01'].cardsReviewed).toBe(10);
  });

  it('absent de la clé quand aucun des deux côtés ne la définit', () => {
    const logA = { '2026-06-01': { seconds: 10, lessonsCompleted: 1, xp: 10, exercisesDone: 2 } };
    const logB = { '2026-06-01': { seconds: 20, lessonsCompleted: 1, xp: 10, exercisesDone: 2 } };

    const merged = mergeActivityLogs(logA, logB);
    expect(Object.prototype.hasOwnProperty.call(merged['2026-06-01'], 'cardsReviewed')).toBe(false);
  });
});

describe('srsData — computeStreak avec cardsReviewed', () => {
  it('un jour avec cardsReviewed seul (exercisesDone 0) compte comme actif', () => {
    const log = {
      '2026-06-01': { seconds: 60, lessonsCompleted: 0, xp: 0, exercisesDone: 0, cardsReviewed: 5 },
    };

    const streak = computeStreak(log, '2026-06-01');
    expect(streak.currentStreak).toBe(1);
  });

  it('hier + aujourd\'hui avec cardsReviewed seul = currentStreak 2', () => {
    const log = {
      '2026-06-01': { seconds: 60, lessonsCompleted: 0, xp: 0, exercisesDone: 0, cardsReviewed: 5 },
      '2026-06-02': { seconds: 60, lessonsCompleted: 0, xp: 0, exercisesDone: 0, cardsReviewed: 3 },
    };

    const streak = computeStreak(log, '2026-06-02');
    expect(streak.currentStreak).toBe(2);
  });
});

describe('srsData — ensureCardsForProgress', () => {
  it('renvoie la même référence (toBe) quand rien ne manque', () => {
    const baseProgress: UserProgress = {
      completedLessons: ['lesson_2_1'],
      completedModules: [],
      completedQuizzes: [],
      masteredFlashcards: [],
      totalXpEarned: 100,
      totalLessonsCompleted: 1,
      totalTimeSpent: 120,
    };

    const withCards = ensureCardsForProgress(baseProgress, '2026-06-01');
    expect(withCards).not.toBe(baseProgress);

    // Deuxième appel : toutes les cartes sont déjà présentes -> référence identique (toBe)
    const secondCall = ensureCardsForProgress(withCards, '2026-06-01');
    expect(secondCall).toBe(withCards);
  });

  it('ajout partiel : 2 leçons terminées dont une déjà carte-ifiée', () => {
    const p1: UserProgress = {
      completedLessons: ['lesson_2_1'],
      completedModules: [],
      completedQuizzes: [],
      masteredFlashcards: [],
      totalXpEarned: 100,
      totalLessonsCompleted: 1,
      totalTimeSpent: 120,
    };

    const withL1 = ensureCardsForProgress(p1, '2026-06-01');
    const countL1 = Object.keys(withL1.srsCards ?? {}).length;

    const p2: UserProgress = {
      ...withL1,
      completedLessons: ['lesson_2_1', 'lesson_2_2'],
    };

    const withL2 = ensureCardsForProgress(p2, '2026-06-01');
    const countL2 = Object.keys(withL2.srsCards ?? {}).length;

    expect(countL2).toBeGreaterThan(countL1);
  });

  it('progress sans srsCards', () => {
    const p0: UserProgress = {
      completedLessons: ['lesson_2_1'],
      completedModules: [],
      completedQuizzes: [],
      masteredFlashcards: [],
      totalXpEarned: 100,
      totalLessonsCompleted: 1,
      totalTimeSpent: 120,
    };

    const res = ensureCardsForProgress(p0, '2026-06-01');
    expect(res.srsCards).toBeDefined();
    expect(Object.keys(res.srsCards!).length).toBeGreaterThan(0);
  });

  it('ignore dictation_module_N, dialogue_module_N et lesson_1_x', () => {
    const p0: UserProgress = {
      completedLessons: ['lesson_1_1', 'dictation_module_2', 'dialogue_module_2'],
      completedModules: [],
      completedQuizzes: [],
      masteredFlashcards: [],
      totalXpEarned: 100,
      totalLessonsCompleted: 3,
      totalTimeSpent: 120,
    };

    const res = ensureCardsForProgress(p0, '2026-06-01');
    expect(res).toBe(p0); // Aucune carte à ajouter -> référence identique
  });

  it('ne mute pas l\'entrée (Object.freeze)', () => {
    const frozenProgress: UserProgress = Object.freeze({
      completedLessons: ['lesson_2_1'],
      completedModules: [],
      completedQuizzes: [],
      masteredFlashcards: [],
      totalXpEarned: 100,
      totalLessonsCompleted: 1,
      totalTimeSpent: 120,
    });

    const res = ensureCardsForProgress(frozenProgress, '2026-06-01');
    expect(res).not.toBe(frozenProgress);
  });

  it('completedLessons vide renvoie la même référence', () => {
    const emptyProgress: UserProgress = {
      completedLessons: [],
      completedModules: [],
      completedQuizzes: [],
      masteredFlashcards: [],
      totalXpEarned: 0,
      totalLessonsCompleted: 0,
      totalTimeSpent: 0,
    };

    expect(ensureCardsForProgress(emptyProgress, '2026-06-01')).toBe(emptyProgress);
  });
});

describe('srsData — applyCardReviewToUser', () => {
  const makeUser = (overrides = {}): User => ({
    id: 'u1',
    email: 'test@example.com',
    displayName: 'Test',
    photoURL: null,
    level: 1,
    xp: 100,
    xpToNextLevel: 100,
    streak: 1,
    longestStreak: 1,
    hearts: 5,
    maxHearts: 5,
    premium: false,
    premiumExpiresAt: null,
    language: 'fr',
    targetLanguage: 'pl',
    progress: {
      completedLessons: ['lesson_2_1'],
      completedModules: [],
      completedQuizzes: [],
      masteredFlashcards: [],
      totalXpEarned: 100,
      totalLessonsCompleted: 1,
      totalTimeSpent: 300,
    },
    achievements: [],
    dailyGoal: 10,
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
    lastLoginAt: new Date('2026-01-01'),
    ...overrides,
  });

  it('remplace la carte dans srsCards, +1 cardsReviewed, +1 newCardsIntroduced seulement si isNewCard true', () => {
    const user0 = makeUser();
    const c1 = createCard('v_2_1_01', '2026-06-01');

    // Révision d'une carte nouvelle
    const u1 = applyCardReviewToUser(user0, c1, true, '2026-06-01');
    expect(u1.progress.srsCards?.['v_2_1_01']).toEqual(c1);
    expect(u1.activityLog?.['2026-06-01']?.cardsReviewed).toBe(1);
    expect(u1.activityLog?.['2026-06-01']?.newCardsIntroduced).toBe(1);

    // Révision d'une carte non nouvelle
    const c1Reviewed = reviewCard(c1, SU, '2026-06-01');
    const u2 = applyCardReviewToUser(u1, c1Reviewed, false, '2026-06-01');
    expect(u2.progress.srsCards?.['v_2_1_01']).toEqual(c1Reviewed);
    expect(u2.activityLog?.['2026-06-01']?.cardsReviewed).toBe(2);
    expect(u2.activityLog?.['2026-06-01']?.newCardsIntroduced).toBe(1);
  });

  it('crée le jour s\'il est absent avec seconds/lessonsCompleted/xp/exercisesDone à 0', () => {
    const userBare = makeUser({ activityLog: undefined });
    const c1 = createCard('v_2_1_01', '2026-06-01');

    const u1 = applyCardReviewToUser(userBare, c1, true, '2026-06-01');
    expect(u1.activityLog?.['2026-06-01']).toEqual({
      seconds: 0,
      lessonsCompleted: 0,
      xp: 0,
      exercisesDone: 0,
      cardsReviewed: 1,
      newCardsIntroduced: 1,
    });
  });

  it('ne mute pas l\'entrée (Object.freeze)', () => {
    const frozenUser = Object.freeze(makeUser());
    const c1 = createCard('v_2_1_01', '2026-06-01');

    const res = applyCardReviewToUser(frozenUser, c1, true, '2026-06-01');
    expect(res).not.toBe(frozenUser);
  });
});

describe('srsData — makeCardsDue', () => {
  it('met dueDate à todayKey pour toutes les cartes non nouvelles et conserve les nouvelles intactes', () => {
    const todayKey = '2026-06-01';
    const cNew = createCard('c_new', todayKey, false); // new
    const cReviewed: CardState = { id: 'c_rev', ease: 2.5, interval: 10, repetitions: 2, lapses: 0, dueDate: '2026-06-11', lastReviewedDate: '2026-06-01' };

    const srsCards = { c_new: cNew, c_rev: cReviewed };
    const res = makeCardsDue(srsCards, todayKey);

    expect(res['c_new'].dueDate).toBe(todayKey); // Nouvelle inchangée (dueDate déjà 2026-06-01)
    expect(res['c_rev'].dueDate).toBe(todayKey); // Rendue due aujourd'hui !
    expect(res['c_rev'].interval).toBe(10); // Intervalle conservé
  });

  it('ne mute pas l\'entrée (Object.freeze)', () => {
    const todayKey = '2026-06-01';
    const frozenCards = Object.freeze({
      c1: Object.freeze({ id: 'c1', ease: 2.5, interval: 10, repetitions: 2, lapses: 0, dueDate: '2026-06-11', lastReviewedDate: '2026-06-01' })
    });

    const res = makeCardsDue(frozenCards as any, todayKey);
    expect(res).not.toBe(frozenCards);
    expect(res['c1'].dueDate).toBe(todayKey);
  });
});
