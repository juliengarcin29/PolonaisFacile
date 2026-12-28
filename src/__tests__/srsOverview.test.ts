// ============================================================
// src/__tests__/srsOverview.test.ts
// Tests unitaires complets pour getReviewOverview
// ============================================================

import { describe, it, expect } from '@jest/globals';
import { CardState, createCard, reviewCard, PAS_SU, SU } from '../utils/srsEngine';
import { getReviewOverview } from '../utils/srsOverview';

describe('srsOverview — getReviewOverview', () => {
  const todayKey = '2026-06-01';

  it('srsCards undefined ou {} -> tout à 0 et isUpToDate true', () => {
    const res1 = getReviewOverview(undefined, todayKey, 0);
    expect(res1).toEqual({
      dueCount: 0,
      newAvailable: 0,
      newWaiting: 0,
      solidCount: 0,
      totalCards: 0,
      sessionCards: 0,
      isUpToDate: true,
    });

    const res2 = getReviewOverview({}, todayKey, 0);
    expect(res2).toEqual({
      dueCount: 0,
      newAvailable: 0,
      newWaiting: 0,
      solidCount: 0,
      totalCards: 0,
      sessionCards: 0,
      isUpToDate: true,
    });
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

    const res = getReviewOverview(cards, todayKey, 20); // 20 déjà introduites > 8 max par jour
    expect(res.newAvailable).toBe(0);
    expect(res.isUpToDate).toBe(true);
  });

  it('14 nouvelles, 0 introduite aujourd\'hui -> newAvailable 8, newWaiting 6', () => {
    const cards: Record<string, CardState> = {};
    for (let i = 1; i <= 14; i++) {
      cards[`c_${i}`] = createCard(`c_${i}`, todayKey, false);
    }
    const res = getReviewOverview(cards, todayKey, 0);
    expect(res.newAvailable).toBe(8);
    expect(res.newWaiting).toBe(6);
  });

  it('14 nouvelles, 5 introduites -> newAvailable 3, newWaiting 11', () => {
    const cards: Record<string, CardState> = {};
    for (let i = 1; i <= 14; i++) {
      cards[`c_${i}`] = createCard(`c_${i}`, todayKey, false);
    }
    const res = getReviewOverview(cards, todayKey, 5);
    expect(res.newAvailable).toBe(3);
    expect(res.newWaiting).toBe(11);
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

  it('25 dues + 5 nouvelles -> session de 12 (toutes dues)', () => {
    const cards: Record<string, CardState> = {};

    // 25 cartes dues
    for (let i = 1; i <= 25; i++) {
      const id = `due_${i}`;
      cards[id] = {
        id,
        ease: 2.5,
        interval: 1,
        repetitions: 1,
        lapses: 0,
        dueDate: '2026-05-30',
        lastReviewedDate: '2026-05-29',
      };
    }

    // 5 nouvelles cartes
    for (let i = 1; i <= 5; i++) {
      const id = `new_${i}`;
      cards[id] = createCard(id, todayKey, false);
    }

    const res = getReviewOverview(cards, todayKey, 0);

    expect(res.totalCards).toBe(30);
    expect(res.dueCount).toBe(25);
    expect(res.newAvailable).toBe(5);
    expect(res.sessionCards).toBe(12); // dueInSession (12) + newAvailable (5) plafonné à REVIEW_SESSION_SIZE (12)
    expect(res.isUpToDate).toBe(false);
  });

  it('5 dues + 8 nouvelles -> session de 10 (seuil < 20 dues)', () => {
    const cards: Record<string, CardState> = {};

    // 5 dues
    for (let i = 1; i <= 5; i++) {
      const id = `due_${i}`;
      cards[id] = {
        id,
        ease: 2.5,
        interval: 1,
        repetitions: 1,
        lapses: 0,
        dueDate: '2026-05-30',
        lastReviewedDate: '2026-05-29',
      };
    }

    // 8 nouvelles
    for (let i = 1; i <= 8; i++) {
      const id = `new_${i}`;
      cards[id] = createCard(id, todayKey, false);
    }

    const res = getReviewOverview(cards, todayKey, 0);

    expect(res.dueCount).toBe(5);
    expect(res.newAvailable).toBe(8);
    expect(res.sessionCards).toBe(10); // dueInSession (5) + newAvailable (8) plafonné à REVIEW_SESSION_SIZE_SMALL (10)
    expect(res.isUpToDate).toBe(false);
  });

  it('plafond de nouvelles atteint (newIntroducedToday = 8 -> 0 nouvelle, isUpToDate true si pas de dues)', () => {
    const cards: Record<string, CardState> = {
      new_1: createCard('new_1', todayKey, false),
      new_2: createCard('new_2', todayKey, false),
    };

    const res = getReviewOverview(cards, todayKey, 8);

    expect(res.dueCount).toBe(0);
    expect(res.newAvailable).toBe(0);
    expect(res.sessionCards).toBe(0);
    expect(res.isUpToDate).toBe(true);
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

  it('compte correctement les cartes solides', () => {
    const solidCard: CardState = {
      id: 'solid_1',
      ease: 2.5,
      interval: 25,
      repetitions: 4,
      lapses: 0,
      dueDate: '2026-06-25',
      lastReviewedDate: '2026-06-01',
    };

    const res = getReviewOverview({ solid_1: solidCard }, todayKey, 0);
    expect(res.solidCount).toBe(1);
  });

  it('ne mute pas l\'entrée (Object.freeze)', () => {
    const frozenCards: Record<string, CardState> = Object.freeze({
      c1: Object.freeze(createCard('c1', todayKey, false)),
    });

    expect(() => getReviewOverview(frozenCards, todayKey, 0)).not.toThrow();
  });
});
