// ============================================================
// src/__tests__/reviewSession.test.ts
// Tests unitaires complets pour le moteur reviewSession.ts
// ============================================================

import { describe, it, expect } from '@jest/globals';
import type { ActivityLog } from '../types';
import { CardState, createCard, reviewCard, SU, PAS_SU } from '../utils/srsEngine';
import {
  getNewIntroducedToday,
  buildReviewSession,
  submitAnswer,
  getCurrentItem,
  computeSessionSummary,
  evaluateChoice,
  evaluateTrueFalse,
  getProgressDots,
  ReviewSessionState,
} from '../utils/reviewSession';
import { getLessonCardIds } from '../utils/srsData';
import { getAllReviewItems } from '../utils/reviewCardGenerator';

describe('reviewSession — getNewIntroducedToday', () => {
  it('renvoie 0 si journal absent ou jour absent', () => {
    expect(getNewIntroducedToday(undefined, '2026-06-01')).toBe(0);
    expect(getNewIntroducedToday({}, '2026-06-01')).toBe(0);
  });

  it('renvoie la valeur enregistrée pour le jour donné', () => {
    const log: ActivityLog = {
      '2026-06-01': { seconds: 10, lessonsCompleted: 0, xp: 0, exercisesDone: 0, newCardsIntroduced: 5 }
    };
    expect(getNewIntroducedToday(log, '2026-06-01')).toBe(5);
  });
});

describe('reviewSession — buildReviewSession (Dues, Nouvelles, Ordre et Plafonds)', () => {
  const todayKey = '2026-06-01';

  it('place les cartes dues avant les nouvelles', () => {
    const cards: Record<string, CardState> = {
      v_2_1_01: createCard('v_2_1_01', todayKey, false), // Nouvelle
      v_2_1_02: { id: 'v_2_1_02', ease: 2.5, interval: 1, repetitions: 1, lapses: 0, dueDate: '2026-05-30', lastReviewedDate: '2026-05-29' } // Due
    };

    const session = buildReviewSession(cards, todayKey, 'fr', 42, 0);
    expect(session.items.length).toBe(2);
    expect(session.items[0].cardId).toBe('v_2_1_02'); // Due en premier
    expect(session.items[1].cardId).toBe('v_2_1_01'); // Nouvelle en second
  });

  it('ordonne les cartes dues selon sortByPriority (plus en retard en premier)', () => {
    const cards: Record<string, CardState> = {
      v_2_1_02: { id: 'v_2_1_02', ease: 2.5, interval: 5, repetitions: 1, lapses: 0, dueDate: '2026-05-31', lastReviewedDate: '2026-05-26' },
      v_2_1_03: { id: 'v_2_1_03', ease: 2.5, interval: 5, repetitions: 1, lapses: 0, dueDate: '2026-05-20', lastReviewedDate: '2026-05-15' },
    };

    const session = buildReviewSession(cards, todayKey, 'fr', 42, 0);
    expect(session.items[0].cardId).toBe('v_2_1_03'); // Plus ancienne échéance en premier
    expect(session.items[1].cardId).toBe('v_2_1_02');
  });

  it('sélectionne les nouvelles cartes dans l\'ORDRE DU PROGRAMME (v_2_1_01 avant v_10_1_01)', () => {
    const cards: Record<string, CardState> = {
      v_10_1_01: createCard('v_10_1_01', todayKey, false),
      v_2_1_01: createCard('v_2_1_01', todayKey, false),
    };

    const session = buildReviewSession(cards, todayKey, 'fr', 42, 0);
    expect(session.items[0].cardId).toBe('v_2_1_01');
    expect(session.items[1].cardId).toBe('v_10_1_01');
  });

  it('a) 25 dues + 5 nouvelles -> 12 items, tous dues (wasNew false), 0 nouvelle', () => {
    const allFrItems = getAllReviewItems('fr');
    const cards: Record<string, CardState> = {};

    // 25 cartes dues avec des IDs valides
    for (let i = 0; i < 25; i++) {
      const item = allFrItems[i];
      cards[item.id] = {
        id: item.id,
        ease: 2.5,
        interval: 1,
        repetitions: 1,
        lapses: 0,
        dueDate: '2026-05-30',
        lastReviewedDate: '2026-05-29',
      };
    }
    // 5 nouvelles cartes
    for (let i = 25; i < 30; i++) {
      const item = allFrItems[i];
      cards[item.id] = createCard(item.id, todayKey, false);
    }

    const session = buildReviewSession(cards, todayKey, 'fr', 42, 0);
    expect(session.items.length).toBe(12);
    expect(session.items.every(it => it.wasNew === false)).toBe(true);
  });

  it('b) 5 dues + 8 nouvelles -> 10 items = 5 dues puis 5 nouvelles', () => {
    const allFrItems = getAllReviewItems('fr');
    const cards: Record<string, CardState> = {};

    // 5 dues
    for (let i = 0; i < 5; i++) {
      const item = allFrItems[i];
      cards[item.id] = {
        id: item.id,
        ease: 2.5,
        interval: 1,
        repetitions: 1,
        lapses: 0,
        dueDate: '2026-05-30',
        lastReviewedDate: '2026-05-29',
      };
    }
    // 8 nouvelles
    for (let i = 5; i < 13; i++) {
      const item = allFrItems[i];
      cards[item.id] = createCard(item.id, todayKey, false);
    }

    const session = buildReviewSession(cards, todayKey, 'fr', 42, 0);
    expect(session.items.length).toBe(10);
    expect(session.items.slice(0, 5).every(it => it.wasNew === false)).toBe(true);
    expect(session.items.slice(5, 10).every(it => it.wasNew === true)).toBe(true);
  });

  it('c) 15 dues, 0 nouvelle -> 10 items', () => {
    const allFrItems = getAllReviewItems('fr');
    const cards: Record<string, CardState> = {};

    for (let i = 0; i < 15; i++) {
      const item = allFrItems[i];
      cards[item.id] = {
        id: item.id,
        ease: 2.5,
        interval: 1,
        repetitions: 1,
        lapses: 0,
        dueDate: '2026-05-30',
        lastReviewedDate: '2026-05-29',
      };
    }

    const session = buildReviewSession(cards, todayKey, 'fr', 42, 0);
    expect(session.items.length).toBe(10);
  });

  it('écarte et ne compte pas une carte dont l\'ID n\'existe pas dans le contenu', () => {
    const cards: Record<string, CardState> = {
      v_unknown_999: createCard('v_unknown_999', todayKey, false),
      v_2_1_01: createCard('v_2_1_01', todayKey, false),
    };

    const session = buildReviewSession(cards, todayKey, 'fr', 42, 0);
    expect(session.items.length).toBe(1);
    expect(session.items[0].cardId).toBe('v_2_1_01');
  });

  it('f) pool restreint : élève avec seulement les cartes de lesson_2_1 -> session valide', () => {
    const l21Ids = getLessonCardIds('lesson_2_1');
    const cards: Record<string, CardState> = {};
    l21Ids.forEach(id => {
      cards[id] = createCard(id, todayKey, false);
    });

    const session = buildReviewSession(cards, todayKey, 'fr', 42, 0);
    expect(session.items.length).toBe(l21Ids.length);

    session.items.forEach(item => {
      const fmt = item.cardData.format;
      expect(['emoji_choice', 'listen_choice', 'true_false', 'flip']).toContain(fmt);
      expect(fmt).not.toBe('match_round');

      if (item.cardData.options) {
        expect(item.cardData.correctIndex).toBeGreaterThanOrEqual(0);
        expect(item.cardData.correctIndex).toBeLessThan(item.cardData.options.length);

        item.cardData.options.forEach(opt => {
          expect(l21Ids).toContain(opt.id);
        });
      }
    });
  });

  it('g) carte avancée (interval 30, repetitions 4, due aujourd\'hui) -> format flip ou listen_choice', () => {
    const cards: Record<string, CardState> = {
      v_2_1_01: {
        id: 'v_2_1_01',
        ease: 2.5,
        interval: 30,
        repetitions: 4,
        lapses: 0,
        dueDate: todayKey,
        lastReviewedDate: '2026-05-02',
      },
    };

    const session = buildReviewSession(cards, todayKey, 'fr', 42, 0);
    const fmt = session.items[0].cardData.format;
    expect(['flip', 'listen_choice']).toContain(fmt);
  });
});

describe('reviewSession — submitAnswer, Rattrapage et anti double-appui', () => {
  const todayKey = '2026-06-01';

  it('d) double appui & rattrapage : une seule carte ratée -> items [A, A (rattrapage)], index 1, submitAnswer(s1, 0, SU) renvoie s1 (ignoré)', () => {
    const cards: Record<string, CardState> = {
      v_2_1_01: createCard('v_2_1_01', todayKey, false),
    };

    const session = buildReviewSession(cards, todayKey, 'fr', 42, 0);
    expect(session.items.length).toBe(1);

    // 1) 1er passage : échec (PAS_SU) avec expectedIndex 0
    const { state: s1, firstAttempt } = submitAnswer(session, 0, PAS_SU);
    expect(firstAttempt).toBeDefined();
    expect(s1.items.length).toBe(2); // [A, A (rattrapage)]
    expect(s1.index).toBe(1);

    // 2) Double appui : ré-appel avec expectedIndex 0 alors que index est 1 -> renvoie EXACTEMENT s1
    const { state: s1RetryAgain, firstAttempt: faIgnored } = submitAnswer(s1, 0, SU);
    expect(s1RetryAgain).toBe(s1);
    expect(faIgnored).toBeUndefined();

    // 3) Passage au rattrapage avec expectedIndex 1 -> termine la session
    const { state: sEnd } = submitAnswer(s1, 1, SU);
    expect(sEnd.isCompleted).toBe(true);
  });

  it('e) mauvais expectedIndex ignoré ; après la fin ignoré', () => {
    const cards: Record<string, CardState> = {
      v_2_1_01: createCard('v_2_1_01', todayKey, false),
    };

    const session = buildReviewSession(cards, todayKey, 'fr', 42, 0);

    // Mauvais expectedIndex
    const { state: sWrong } = submitAnswer(session, 999, SU);
    expect(sWrong).toBe(session);

    // Bon expectedIndex 0
    const { state: sGood } = submitAnswer(session, 0, SU);
    expect(sGood.isCompleted).toBe(true);

    // Appui après fin
    const { state: sAfterEnd } = submitAnswer(sGood, 1, SU);
    expect(sAfterEnd).toBe(sGood);
  });

  it('h) firstAttempt.before égale l\'état de départ conservé dans startStates', () => {
    const cardInitial: CardState = {
      id: 'v_2_1_01',
      ease: 2.5,
      interval: 6,
      repetitions: 2,
      lapses: 0,
      dueDate: todayKey,
      lastReviewedDate: '2026-05-26',
    };

    const cards = { v_2_1_01: cardInitial };
    const session = buildReviewSession(cards, todayKey, 'fr', 42, 0);

    const { firstAttempt } = submitAnswer(session, 0, SU);
    expect(firstAttempt).toBeDefined();
    expect(firstAttempt!.before).toEqual(cardInitial);
  });

  it('i) non-mutation : Object.freeze profond de srsCards et de la session -> pas d\'exception ET résultat est un nouvel objet', () => {
    const frozenCards = Object.freeze({
      v_2_1_01: Object.freeze(createCard('v_2_1_01', todayKey, false))
    });

    const session = buildReviewSession(frozenCards as any, todayKey, 'fr', 42, 0);
    const frozenSession = Object.freeze({
      ...session,
      items: Object.freeze([...session.items]),
      startStates: Object.freeze({ ...session.startStates }),
      firstAttempts: Object.freeze({ ...session.firstAttempts }),
    });

    const res = submitAnswer(frozenSession as any, 0, SU);
    expect(res.state).not.toBe(frozenSession);
    expect(res.state.isCompleted).toBe(true);
  });
});

describe('reviewSession — computeSessionSummary & Déterminisme', () => {
  const todayKey = '2026-06-01';

  it('calcule correctement le résumé de fin de session', () => {
    const cards: Record<string, CardState> = {
      v_2_1_01: createCard('v_2_1_01', todayKey, false),
      v_2_1_02: { id: 'v_2_1_02', ease: 2.5, interval: 6, repetitions: 2, lapses: 0, dueDate: todayKey, lastReviewedDate: '2026-05-26' },
    };

    let session = buildReviewSession(cards, todayKey, 'fr', 42, 0);

    // v_2_1_02 (index 0, due) -> SU -> rep 3 (devient apprise !)
    const { state: s1 } = submitAnswer(session, 0, SU);
    // v_2_1_01 (index 1, new) -> PAS_SU -> échec
    const { state: s2 } = submitAnswer(s1, 1, PAS_SU);

    const summary = computeSessionSummary(s2);
    expect(summary.reviewedCount).toBe(2);
    expect(summary.newIntroducedCount).toBe(1);
    expect(summary.correctCount).toBe(1);
    expect(summary.missedCount).toBe(1);
    expect(summary.newlyLearnedCount).toBe(1); // v_2_1_02 est devenue apprise !
  });

  it('déterminisme : même graine -> même file de cartes', () => {
    const cards: Record<string, CardState> = {
      v_2_1_01: createCard('v_2_1_01', todayKey, false),
      v_2_1_02: createCard('v_2_1_02', todayKey, false),
    };

    const s1 = buildReviewSession(cards, todayKey, 'fr', 123, 0);
    const s2 = buildReviewSession(cards, todayKey, 'fr', 123, 0);
    expect(s1).toEqual(s2);
  });

  it('rattrapage répondu PAS_SU : aucun second rattrapage, items.length reste 2, la session se termine', () => {
    const cards: Record<string, CardState> = {
      v_2_1_01: createCard('v_2_1_01', todayKey, false),
    };

    const session = buildReviewSession(cards, todayKey, 'fr', 42, 0);
    // 1er passage : PAS_SU -> ajoute 1 retry (items.length 2)
    const { state: s1 } = submitAnswer(session, 0, PAS_SU);
    expect(s1.items.length).toBe(2);

    // 2e passage (rattrapage) : PAS_SU -> aucun nouveau rattrapage, items.length reste 2
    const { state: s2, firstAttempt } = submitAnswer(s1, 1, PAS_SU);
    expect(firstAttempt).toBeUndefined();
    expect(s2.items.length).toBe(2);
    expect(s2.isCompleted).toBe(true);
  });

  it('fonctions pures d\'évaluation (evaluateChoice, evaluateTrueFalse, getProgressDots)', () => {
    // 1) getProgressDots
    expect(getProgressDots(0)).toBe(0);
    expect(getProgressDots(1)).toBe(1);
    expect(getProgressDots(2)).toBe(2);
    expect(getProgressDots(3)).toBe(3);
    expect(getProgressDots(5)).toBe(3); // plafonné à 3

    // 2) Garde-fou sur 7 leçons
    const lessonIds = ['lesson_2_1', 'lesson_2_2', 'lesson_3_1', 'lesson_4_1', 'lesson_5_1', 'lesson_6_1', 'lesson_7_1'];
    const cards: Record<string, CardState> = {};
    lessonIds.forEach(lId => {
      getLessonCardIds(lId).forEach(cId => {
        cards[cId] = createCard(cId, todayKey, false);
      });
    });

    const session = buildReviewSession(cards, todayKey, 'fr', 42, 0);
    session.items.forEach(item => {
      const data = item.cardData;
      if (data.format === 'emoji_choice' || data.format === 'listen_choice') {
        if (data.options && data.correctIndex !== undefined) {
          expect(evaluateChoice(data, data.correctIndex)).toBe(true);
          data.options.forEach((_, idx) => {
            if (idx !== data.correctIndex) {
              expect(evaluateChoice(data, idx)).toBe(false);
            }
          });
        }
      } else if (data.format === 'true_false') {
        expect(data.isTrue).toBeDefined();
        expect(evaluateTrueFalse(data, data.isTrue!)).toBe(true);
        expect(evaluateTrueFalse(data, !data.isTrue!)).toBe(false);
      }
    });
  });
});
