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
  computeSessionXp,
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

  it('a) 1 carte, PAS_SU à chaque fois : items passe à 2 puis 3 ; session terminée après 3e échec', () => {
    const cards: Record<string, CardState> = {
      v_2_1_01: createCard('v_2_1_01', todayKey, false),
    };

    const session = buildReviewSession(cards, todayKey, 'fr', 42, 0);
    expect(session.items.length).toBe(1);

    // 1er échec
    const { state: s1, firstAttempt: fa1 } = submitAnswer(session, 0, PAS_SU);
    expect(fa1).toBeDefined();
    expect(s1.items.length).toBe(2);
    expect(s1.firstAttempts['v_2_1_01'].after.lapses).toBe(1);

    // 2e échec (1er rattrapage)
    const { state: s2, firstAttempt: fa2 } = submitAnswer(s1, 1, PAS_SU);
    expect(fa2).toBeUndefined(); // pas de second SM-2
    expect(s2.items.length).toBe(3);
    expect(s2.firstAttempts['v_2_1_01'].after.lapses).toBe(1);

    // 3e échec (2e rattrapage, max atteint) -> pas de 3e rattrapage, session terminée
    const { state: s3, firstAttempt: fa3 } = submitAnswer(s2, 2, PAS_SU);
    expect(fa3).toBeUndefined();
    expect(s3.items.length).toBe(3);
    expect(s3.isCompleted).toBe(true);
  });

  it('b) 1 carte, PAS_SU puis SU sur le rattrapage : session terminée, firstAttempt undefined au rattrapage, firstAttempts[cardId] inchangé', () => {
    const cards: Record<string, CardState> = {
      v_2_1_01: createCard('v_2_1_01', todayKey, false),
    };

    const session = buildReviewSession(cards, todayKey, 'fr', 42, 0);
    const { state: s1, firstAttempt: fa1 } = submitAnswer(session, 0, PAS_SU);
    expect(fa1).toBeDefined();
    const originalAttemptObj = s1.firstAttempts['v_2_1_01'];

    const { state: s2, firstAttempt: fa2 } = submitAnswer(s1, 1, SU);
    expect(fa2).toBeUndefined();
    expect(s2.firstAttempts['v_2_1_01']).toBe(originalAttemptObj);
    expect(s2.isCompleted).toBe(true);
  });

  it('c) 6 cartes, échec de la carte d\'index 0 : le rattrapage est inséré à l\'index 4 avec 3 cartes entre les deux', () => {
    const allFrItems = getAllReviewItems('fr');
    const cards: Record<string, CardState> = {};
    for (let i = 0; i < 6; i++) {
      cards[allFrItems[i].id] = createCard(allFrItems[i].id, todayKey, false);
    }

    const session = buildReviewSession(cards, todayKey, 'fr', 42, 0);
    expect(session.items.length).toBe(6);

    const targetId = session.items[0].cardId;
    const { state: s1 } = submitAnswer(session, 0, PAS_SU);

    expect(s1.items.length).toBe(7);
    expect(s1.items[4].cardId).toBe(targetId);
    expect(s1.items[4].isRetry).toBe(true);
    expect(s1.items[4].attempt).toBe(1);
  });

  it('d) variantes de rattrapage : chaque variante a le même format et correctIndex valide', () => {
    const cards: Record<string, CardState> = {
      v_2_1_01: createCard('v_2_1_01', todayKey, false),
    };

    const session = buildReviewSession(cards, todayKey, 'fr', 42, 0);
    const item0 = session.items[0];
    expect(item0.retryVariants.length).toBe(2);

    item0.retryVariants.forEach(variant => {
      expect(variant.format).toBe(item0.cardData.format);
      if (variant.options) {
        expect(variant.correctIndex).toBeDefined();
        expect(variant.options[variant.correctIndex!].id).toBe('v_2_1_01');
      }
    });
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

  it('e_bis) getCurrentItem renvoie l\'item courant puis undefined à la fin', () => {
    const cards: Record<string, CardState> = {
      v_2_1_01: createCard('v_2_1_01', todayKey, false),
    };

    const session = buildReviewSession(cards, todayKey, 'fr', 42, 0);
    expect(getCurrentItem(session)?.cardId).toBe('v_2_1_01');

    const { state: sEnd } = submitAnswer(session, 0, SU);
    expect(getCurrentItem(sEnd)).toBeUndefined();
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

  it('f) reviewedCount du résumé ne compte que les premières réponses (et newlyLearnedCount)', () => {
    const cards: Record<string, CardState> = {
      v_2_1_01: createCard('v_2_1_01', todayKey, false),
      v_2_1_02: { id: 'v_2_1_02', ease: 2.5, interval: 6, repetitions: 2, lapses: 0, dueDate: todayKey, lastReviewedDate: '2026-05-26' },
    };

    let session = buildReviewSession(cards, todayKey, 'fr', 42, 0);

    // v_2_1_02 (index 0, due) -> SU -> rep 3 (devient apprise !)
    const { state: s1 } = submitAnswer(session, 0, SU);
    // v_2_1_01 (index 1, new) -> PAS_SU -> échec (insère rattrapage)
    const { state: s2 } = submitAnswer(s1, 1, PAS_SU);
    // rattrapage v_2_1_01 -> SU -> rejouée
    const { state: s3 } = submitAnswer(s2, 2, SU);

    const summary = computeSessionSummary(s3);
    expect(summary.reviewedCount).toBe(2); // Seulement 2 cartes uniques !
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

  it('computeSessionXp : calcule l\'XP plafonné (0, 1, 2, 3, 12, et 40 -> 10)', () => {
    const makeSummary = (correctCount: number) => ({
      reviewedCount: 10,
      newIntroducedCount: 0,
      correctCount,
      missedCount: 0,
      newlyLearnedCount: 0,
    });

    expect(computeSessionXp(makeSummary(0))).toBe(0);
    expect(computeSessionXp(makeSummary(1))).toBe(1); // ceil(1/2) = 1
    expect(computeSessionXp(makeSummary(2))).toBe(1); // ceil(2/2) = 1
    expect(computeSessionXp(makeSummary(3))).toBe(2); // ceil(3/2) = 2
    expect(computeSessionXp(makeSummary(12))).toBe(6); // ceil(12/2) = 6
    expect(computeSessionXp(makeSummary(40))).toBe(10); // min(10, 20) = 10 (plafond de 10)
  });

  it('fonctions pures d\'évaluation (evaluateChoice, evaluateTrueFalse, getProgressDots)', () => {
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
