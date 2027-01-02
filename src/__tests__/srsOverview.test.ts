// ============================================================
// src/__tests__/srsOverview.test.ts
// Tests unitaires complets pour getReviewOverview
// ============================================================

import { describe, it, expect } from '@jest/globals';
import { CardState, createCard, reviewCard, PAS_SU, SU } from '../utils/srsEngine';
import { getReviewOverview, countLearnedCards } from '../utils/srsOverview';
import { REVIEW_NEW_PER_DAY } from '../config/appConfig';

describe('srsOverview — getReviewOverview', () => {
  const todayKey = '2026-06-01';

  it('srsCards undefined ou {} -> tout à 0 et isUpToDate true', () => {
    const expectedEmpty = {
      dueCount: 0,
      newTotal: 0,
      newAvailable: 0,
      newWaiting: 0,
      inProgressCount: 0,
      learnedCount: 0,
      totalCards: 0,
      sessionCards: 0,
      sessionDue: 0,
      sessionNew: 0,
      isUpToDate: true,
    };

    expect(getReviewOverview(undefined, todayKey, 0)).toEqual(expectedEmpty);
    expect(getReviewOverview({}, todayKey, 0)).toEqual(expectedEmpty);
  });

  it('newIntroducedToday négatif ou NaN traité comme 0', () => {
    const cards: Record<string, CardState> = {
      c1: createCard('c1', todayKey, false),
    };

    const resNeg = getReviewOverview(cards, todayKey, -5);
    const resNaN = getReviewOverview(cards, todayKey, NaN);

    expect(resNeg.newAvailable).toBe(1);
    expect(resNaN.newAvailable).toBe(1);
  });

  it('newAvailable jamais négatif', () => {
    const cards: Record<string, CardState> = {
      c1: createCard('c1', todayKey, false),
    };

    const res = getReviewOverview(cards, todayKey, REVIEW_NEW_PER_DAY + 5); // déjà introduites > max par jour
    expect(res.newAvailable).toBe(0);
    expect(res.isUpToDate).toBe(true);
  });

  it('14 nouvelles, 0 introduite aujourd\'hui -> newAvailable min(14, REVIEW_NEW_PER_DAY), newWaiting 0 si cap >= 14', () => {
    const cards: Record<string, CardState> = {};
    for (let i = 1; i <= 14; i++) {
      cards[`c_${i}`] = createCard(`c_${i}`, todayKey, false);
    }
    const res = getReviewOverview(cards, todayKey, 0);
    const expectedAvail = Math.min(14, REVIEW_NEW_PER_DAY);
    expect(res.newAvailable).toBe(expectedAvail);
    expect(res.newWaiting).toBe(14 - expectedAvail);
  });

  it('14 nouvelles, 5 introduites -> newAvailable min(14, REVIEW_NEW_PER_DAY - 5)', () => {
    const cards: Record<string, CardState> = {};
    for (let i = 1; i <= 14; i++) {
      cards[`c_${i}`] = createCard(`c_${i}`, todayKey, false);
    }
    const res = getReviewOverview(cards, todayKey, 5);
    const expectedAvail = Math.max(0, Math.min(14, REVIEW_NEW_PER_DAY - 5));
    expect(res.newAvailable).toBe(expectedAvail);
    expect(res.newWaiting).toBe(14 - expectedAvail);
  });

  it('4 nouvelles -> newAvailable 4, newWaiting 0', () => {
    const cards: Record<string, CardState> = {};
    for (let i = 1; i <= 4; i++) {
      cards[`c_${i}`] = createCard(`c_${i}`, todayKey, false);
    }
    const res = getReviewOverview(cards, todayKey, 0);
    expect(res.newAvailable).toBe(4);
    expect(res.newWaiting).toBe(0);
  });

  it('cas de découpage de session (sessionCards / sessionDue / sessionNew)', () => {
    const makeDue = (id: string): CardState => ({
      id, ease: 2.5, interval: 1, repetitions: 1, lapses: 0, dueDate: '2026-05-30', lastReviewedDate: '2026-05-29'
    });

    // 1) 5 dues + 8 nouvelles -> 10 / 5 / 5
    const cards1: Record<string, CardState> = {};
    for (let i = 1; i <= 5; i++) cards1[`d_${i}`] = makeDue(`d_${i}`);
    for (let i = 1; i <= 8; i++) cards1[`n_${i}`] = createCard(`n_${i}`, todayKey, false);
    const res1 = getReviewOverview(cards1, todayKey, 0);
    expect(res1.sessionCards).toBe(10);
    expect(res1.sessionDue).toBe(5);
    expect(res1.sessionNew).toBe(5);

    // 2) 25 dues + 5 nouvelles -> 12 / 12 / 0
    const cards2: Record<string, CardState> = {};
    for (let i = 1; i <= 25; i++) cards2[`d_${i}`] = makeDue(`d_${i}`);
    for (let i = 1; i <= 5; i++) cards2[`n_${i}`] = createCard(`n_${i}`, todayKey, false);
    const res2 = getReviewOverview(cards2, todayKey, 0);
    expect(res2.sessionCards).toBe(12);
    expect(res2.sessionDue).toBe(12);
    expect(res2.sessionNew).toBe(0);

    // 3) 15 dues + 0 nouvelle -> 10 / 10 / 0
    const cards3: Record<string, CardState> = {};
    for (let i = 1; i <= 15; i++) cards3[`d_${i}`] = makeDue(`d_${i}`);
    const res3 = getReviewOverview(cards3, todayKey, 0);
    expect(res3.sessionCards).toBe(10);
    expect(res3.sessionDue).toBe(10);
    expect(res3.sessionNew).toBe(0);

    // 4) 3 dues + 14 nouvelles (0 introduite) -> 10 / 3 / 7
    const cards4: Record<string, CardState> = {};
    for (let i = 1; i <= 3; i++) cards4[`d_${i}`] = makeDue(`d_${i}`);
    for (let i = 1; i <= 14; i++) cards4[`n_${i}`] = createCard(`n_${i}`, todayKey, false);
    const res4 = getReviewOverview(cards4, todayKey, 0);
    expect(res4.sessionCards).toBe(10);
    expect(res4.sessionDue).toBe(3);
    expect(res4.sessionNew).toBe(7);

    // 5) 0 due + 14 nouvelles -> 10 / 0 / 10 (session max 10 car 0 due < 20)
    const cards5: Record<string, CardState> = {};
    for (let i = 1; i <= 14; i++) cards5[`n_${i}`] = createCard(`n_${i}`, todayKey, false);
    const res5 = getReviewOverview(cards5, todayKey, 0);
    expect(res5.sessionCards).toBe(10);
    expect(res5.sessionDue).toBe(0);
    expect(res5.sessionNew).toBe(10);
  });

  it('vérifie l\'égalité newTotal + inProgressCount + learnedCount === totalCards sur un jeu mixte', () => {
    const cards: Record<string, CardState> = {
      n1: createCard('n1', todayKey, false),
      n2: createCard('n2', todayKey, false),
      prog1: { id: 'prog1', ease: 2.5, interval: 1, repetitions: 1, lapses: 0, dueDate: '2026-06-02', lastReviewedDate: '2026-06-01' },
      prog2: { id: 'prog2', ease: 2.5, interval: 6, repetitions: 2, lapses: 0, dueDate: '2026-06-08', lastReviewedDate: '2026-06-02' },
      learn1: { id: 'learn1', ease: 2.5, interval: 15, repetitions: 3, lapses: 0, dueDate: '2026-06-23', lastReviewedDate: '2026-06-08' },
      learn2: { id: 'learn2', ease: 2.5, interval: 30, repetitions: 4, lapses: 0, dueDate: '2026-07-08', lastReviewedDate: '2026-06-08' },
    };

    const res = getReviewOverview(cards, todayKey, 0);

    expect(res.newTotal).toBe(2);
    expect(res.inProgressCount).toBe(2);
    expect(res.learnedCount).toBe(2);
    expect(res.totalCards).toBe(6);
    expect(res.newTotal + res.inProgressCount + res.learnedCount).toBe(res.totalCards);
  });

  it('compte correctement les cartes apprises (isLearned) et gère l\'échec', () => {
    const c1: CardState = { id: 'c1', ease: 2.5, interval: 15, repetitions: 3, lapses: 0, dueDate: '2026-06-23', lastReviewedDate: '2026-06-08' };
    const c2: CardState = { id: 'c2', ease: 2.5, interval: 6, repetitions: 2, lapses: 0, dueDate: '2026-06-08', lastReviewedDate: '2026-06-02' };

    const res1 = getReviewOverview({ c1, c2 }, todayKey, 0);
    expect(res1.learnedCount).toBe(1);
    expect(res1.inProgressCount).toBe(1);

    // Échec sur carte apprise -> retombe en cours
    const c1Failed = reviewCard(c1, PAS_SU, todayKey);
    const res2 = getReviewOverview({ c1: c1Failed, c2 }, todayKey, 0);
    expect(res2.learnedCount).toBe(0);
    expect(res2.inProgressCount).toBe(2);
  });

  it('carte non nouvelle ratée avec dueDate aujourd\'hui -> comptée comme due', () => {
    let card = createCard('c1', '2026-05-20', false);
    card = reviewCard(card, SU, '2026-05-20'); // rep 1, due 2026-05-21
    card = reviewCard(card, PAS_SU, todayKey); // échec aujourd'hui -> rep 0, lastReviewedDate '2026-06-01', dueDate '2026-06-02'
    card = { ...card, dueDate: todayKey }; // due aujourd'hui

    const cards: Record<string, CardState> = { c1: card };
    const res = getReviewOverview(cards, todayKey, 0);

    expect(res.dueCount).toBe(1);
    expect(res.sessionCards).toBe(1);
  });

  it('passage de jour : même cartes, todayKey + 1 jour -> carte due demain devient due aujourd\'hui', () => {
    const cardTomorrow: CardState = {
      id: 'c1',
      ease: 2.5,
      interval: 1,
      repetitions: 1,
      lapses: 0,
      dueDate: '2026-06-02',
      lastReviewedDate: '2026-06-01',
    };

    const cards = { c1: cardTomorrow };

    const resToday = getReviewOverview(cards, '2026-06-01', 0);
    expect(resToday.dueCount).toBe(0);

    const resTomorrow = getReviewOverview(cards, '2026-06-02', 0);
    expect(resTomorrow.dueCount).toBe(1);
  });

  it('ne mute pas l\'entrée (Object.freeze)', () => {
    const frozenCards: Record<string, CardState> = Object.freeze({
      c1: Object.freeze(createCard('c1', todayKey, false)),
    });

    expect(() => getReviewOverview(frozenCards, todayKey, 0)).not.toThrow();
  });
});

describe('srsOverview — countLearnedCards', () => {
  it('renvoie 0 pour undefined, journal vide ou uniquement des cartes nouvelles / en cours', () => {
    expect(countLearnedCards(undefined)).toBe(0);
    expect(countLearnedCards({})).toBe(0);

    const cards: Record<string, CardState> = {
      c_new: createCard('c_new', '2026-06-01', false),
      c_prog: { id: 'c_prog', ease: 2.5, interval: 6, repetitions: 2, lapses: 0, dueDate: '2026-06-08', lastReviewedDate: '2026-06-02' }
    };
    expect(countLearnedCards(cards)).toBe(0);
  });

  it('compte correctement les cartes dont repetitions >= 3', () => {
    const cards: Record<string, CardState> = {
      c1: { id: 'c1', ease: 2.5, interval: 15, repetitions: 3, lapses: 0, dueDate: '2026-06-23', lastReviewedDate: '2026-06-08' },
      c2: { id: 'c2', ease: 2.5, interval: 30, repetitions: 4, lapses: 0, dueDate: '2026-07-08', lastReviewedDate: '2026-06-08' },
      c3: { id: 'c3', ease: 2.5, interval: 6, repetitions: 2, lapses: 0, dueDate: '2026-06-08', lastReviewedDate: '2026-06-02' },
    };
    expect(countLearnedCards(cards)).toBe(2);
  });
});
