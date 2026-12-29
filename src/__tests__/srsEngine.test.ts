// ============================================================
// src/__tests__/srsEngine.test.ts
// Tests unitaires complets pour le moteur srsEngine.ts
// ============================================================

import { describe, it, expect } from '@jest/globals';
import {
  CardState,
  INITIAL_EASE,
  MIN_EASE,
  FRAGILE_MAX_INTERVAL,
  ADVANCED_MIN_INTERVAL,
  KNOWN_START_INTERVAL,
  SU,
  PRESQUE,
  PAS_SU,
  CORRECT_AUTO,
  FAUX_AUTO,
  addDaysToKey,
  createCard,
  isNew,
  reviewCard,
  isDue,
  getStage,
  isSolid,
  isLearned,
  LEARNED_MIN_REPETITIONS,
  sortByPriority,
  computeSessionStats,
  mergeCardStates,
  mergeCardMaps,
} from '../utils/srsEngine';

describe('srsEngine — addDaysToKey', () => {
  it('ajoute des jours à la même date', () => {
    expect(addDaysToKey('2026-05-10', 0)).toBe('2026-05-10');
    expect(addDaysToKey('2026-05-10', 5)).toBe('2026-05-15');
  });

  it('gère les fins de mois', () => {
    expect(addDaysToKey('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDaysToKey('2026-02-28', 1)).toBe('2026-03-01');
  });

  it('gère la fin d\'année', () => {
    expect(addDaysToKey('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('gère le 29 février d\'une année bissextile (2028)', () => {
    expect(addDaysToKey('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDaysToKey('2028-02-28', 2)).toBe('2028-03-01');
  });

  it('gère sans décalage les jours de changement d\'heure (Europe/Warsaw : 2026-10-25 et 2027-03-28)', () => {
    expect(addDaysToKey('2026-10-24', 1)).toBe('2026-10-25');
    expect(addDaysToKey('2026-10-25', 1)).toBe('2026-10-26');

    expect(addDaysToKey('2027-03-27', 1)).toBe('2027-03-28');
    expect(addDaysToKey('2027-03-28', 1)).toBe('2027-03-29');
  });
});

describe('srsEngine — createCard & isNew', () => {
  it('crée une carte non connue par défaut', () => {
    const card = createCard('v_2_1_01', '2026-06-01', false);
    expect(card.id).toBe('v_2_1_01');
    expect(card.ease).toBe(INITIAL_EASE);
    expect(card.interval).toBe(0);
    expect(card.repetitions).toBe(0);
    expect(card.lapses).toBe(0);
    expect(card.dueDate).toBe('2026-06-01');
    expect(card.lastReviewedDate).toBeUndefined();
    expect(isNew(card)).toBe(true);
  });

  it('crée une carte connue (known = true)', () => {
    const card = createCard('v_2_1_01', '2026-06-01', true);
    expect(card.id).toBe('v_2_1_01');
    expect(card.interval).toBe(KNOWN_START_INTERVAL);
    expect(card.repetitions).toBe(2);
    expect(card.dueDate).toBe('2026-06-11');
    expect(card.lastReviewedDate).toBeUndefined();
    expect(isNew(card)).toBe(false);
  });
});

describe('srsEngine — reviewCard (SM-2)', () => {
  const baseCard: CardState = {
    id: 'v_1',
    ease: INITIAL_EASE,
    interval: 0,
    repetitions: 0,
    lapses: 0,
    dueDate: '2026-06-01',
  };

  it('première réussite (rep 0 → rep 1) : intervalle 1 jour', () => {
    const next = reviewCard(baseCard, SU, '2026-06-01');
    expect(next.interval).toBe(1);
    expect(next.repetitions).toBe(1);
    expect(next.lapses).toBe(0);
    expect(next.dueDate).toBe('2026-06-02');
    expect(next.lastReviewedDate).toBe('2026-06-01');
  });

  it('deuxième réussite (rep 1 → rep 2) : intervalle 6 jours', () => {
    const card1: CardState = { ...baseCard, repetitions: 1, interval: 1, lastReviewedDate: '2026-06-01' };
    const next = reviewCard(card1, SU, '2026-06-02');
    expect(next.interval).toBe(6);
    expect(next.repetitions).toBe(2);
    expect(next.dueDate).toBe('2026-06-08');
  });

  it('troisième réussite : intervalle = round(previous_interval x ease)', () => {
    const card2: CardState = { ...baseCard, repetitions: 2, interval: 6, ease: 2.5 };
    const next = reviewCard(card2, SU, '2026-06-08');
    expect(next.interval).toBe(Math.round(6 * 2.5)); // 15
    expect(next.repetitions).toBe(3);
    expect(next.dueDate).toBe('2026-06-23');
  });

  it('échec (quality < 3) : interval 1, repetitions 0, lapses + 1', () => {
    const cardMastered: CardState = { ...baseCard, repetitions: 5, interval: 30, ease: 2.5, lapses: 0 };
    const next = reviewCard(cardMastered, PAS_SU, '2026-06-10');
    expect(next.repetitions).toBe(0);
    expect(next.interval).toBe(1);
    expect(next.lapses).toBe(1);
    expect(next.dueDate).toBe('2026-06-11');
  });

  it('facilité ne descend jamais sous MIN_EASE (1.3)', () => {
    let card: CardState = { ...baseCard, ease: 1.3, repetitions: 5, interval: 20 };
    for (let i = 0; i < 10; i++) {
      card = reviewCard(card, PAS_SU, '2026-06-01');
    }
    expect(card.ease).toBeGreaterThanOrEqual(MIN_EASE);
  });

  it('ne mute jamais la carte en entrée', () => {
    const frozen: CardState = Object.freeze({ ...baseCard });
    const next = reviewCard(frozen, SU, '2026-06-01');
    expect(next).not.toBe(frozen);
    expect(frozen.repetitions).toBe(0);
  });

  it('scénario 30 bonnes révisions consécutives : intervalle dépasse 365 jours', () => {
    let card = createCard('v_test', '2026-01-01');
    let today = '2026-01-01';
    for (let i = 0; i < 30; i++) {
      card = reviewCard(card, CORRECT_AUTO, today);
      today = card.dueDate;
    }
    expect(card.interval).toBeGreaterThan(365);
  });
});

describe('srsEngine — isDue', () => {
  const card: CardState = {
    id: 'c1',
    ease: 2.5,
    interval: 5,
    repetitions: 1,
    lapses: 0,
    dueDate: '2026-06-10',
  };

  it('date passée → due (true)', () => {
    expect(isDue(card, '2026-06-11')).toBe(true);
  });

  it('aujourd\'hui (dueDate === todayKey) → due (true)', () => {
    expect(isDue(card, '2026-06-10')).toBe(true);
  });

  it('date future → pas due (false)', () => {
    expect(isDue(card, '2026-06-09')).toBe(false);
  });
});

describe('srsEngine — getStage & isSolid', () => {
  it('bornes d\'intervalle pour getStage (3 / 4 / 20 / 21)', () => {
    const makeWithInterval = (interval: number): CardState => ({
      id: 'x', ease: 2.5, interval, repetitions: 1, lapses: 0, dueDate: '2026-06-01'
    });

    expect(getStage(makeWithInterval(0))).toBe('fragile');
    expect(getStage(makeWithInterval(3))).toBe('fragile');

    expect(getStage(makeWithInterval(4))).toBe('medium');
    expect(getStage(makeWithInterval(20))).toBe('medium');

    expect(getStage(makeWithInterval(21))).toBe('advanced');
    expect(getStage(makeWithInterval(50))).toBe('advanced');
  });

  it('isSolid : interval >= 21 sans lastReviewedDate est false', () => {
    const cardKnownNoReview: CardState = {
      id: 'c1', ease: 2.5, interval: 21, repetitions: 2, lapses: 0, dueDate: '2026-06-01'
    };
    expect(isSolid(cardKnownNoReview)).toBe(false);
  });

  it('carte connue puis une révision réussie (SU) = stade avancé et solide', () => {
    let card = createCard('v_known', '2026-06-01', true);
    // connu = interval 10, rep 2 -> apres SU : rep 3, interval round(10*2.5)=25
    card = reviewCard(card, SU, '2026-06-01');
    expect(getStage(card)).toBe('advanced');
    expect(isSolid(card)).toBe(true);
  });
});

describe('srsEngine — isLearned', () => {
  it('carte neuve -> false', () => {
    const card = createCard('c_new', '2026-06-01', false);
    expect(isLearned(card)).toBe(false);
  });

  it('repetitions 1 et 2 -> false', () => {
    const c1: CardState = { id: 'c1', ease: 2.5, interval: 1, repetitions: 1, lapses: 0, dueDate: '2026-06-02', lastReviewedDate: '2026-06-01' };
    const c2: CardState = { id: 'c2', ease: 2.5, interval: 6, repetitions: 2, lapses: 0, dueDate: '2026-06-08', lastReviewedDate: '2026-06-02' };

    expect(isLearned(c1)).toBe(false);
    expect(isLearned(c2)).toBe(false);
  });

  it('repetitions 3 -> true', () => {
    const c3: CardState = { id: 'c3', ease: 2.5, interval: 15, repetitions: 3, lapses: 0, dueDate: '2026-06-23', lastReviewedDate: '2026-06-08' };
    expect(isLearned(c3)).toBe(true);
  });

  it('createCard puis 3 reviewCard avec SU successifs -> true', () => {
    let card = createCard('c_seq', '2026-06-01', false);
    card = reviewCard(card, SU, '2026-06-01'); // rep 1
    expect(isLearned(card)).toBe(false);
    card = reviewCard(card, SU, '2026-06-02'); // rep 2
    expect(isLearned(card)).toBe(false);
    card = reviewCard(card, SU, '2026-06-08'); // rep 3
    expect(isLearned(card)).toBe(true);
  });

  it('une carte apprise ratée (PAS_SU) -> false (repetitions réinitialisées à 0)', () => {
    let card: CardState = { id: 'c3', ease: 2.5, interval: 15, repetitions: 3, lapses: 0, dueDate: '2026-06-23', lastReviewedDate: '2026-06-08' };
    expect(isLearned(card)).toBe(true);
    card = reviewCard(card, PAS_SU, '2026-06-23');
    expect(isLearned(card)).toBe(false);
  });

  it('ne mute pas l\'entrée', () => {
    const frozenCard: CardState = Object.freeze({ id: 'c3', ease: 2.5, interval: 15, repetitions: 3, lapses: 0, dueDate: '2026-06-23', lastReviewedDate: '2026-06-08' });
    expect(isLearned(frozenCard)).toBe(true);
  });
});

describe('srsEngine — sortByPriority', () => {
  it('trie les cartes dues en premier, la plus en retard d\'abord, puis par intervalle court', () => {
    const cards: CardState[] = [
      { id: 'not_due', ease: 2.5, interval: 5, repetitions: 2, lapses: 0, dueDate: '2026-06-15' },
      { id: 'due_late_long', ease: 2.5, interval: 20, repetitions: 3, lapses: 0, dueDate: '2026-06-01' },
      { id: 'due_late_short', ease: 2.5, interval: 2, repetitions: 1, lapses: 1, dueDate: '2026-06-01' },
      { id: 'due_today', ease: 2.5, interval: 5, repetitions: 2, lapses: 0, dueDate: '2026-06-10' },
    ];

    const sorted = sortByPriority(cards, '2026-06-10');

    expect(sorted[0].id).toBe('due_late_short');
    expect(sorted[1].id).toBe('due_late_long');
    expect(sorted[2].id).toBe('due_today');
    expect(sorted[3].id).toBe('not_due');
  });

  it('en cas d\'égalité de dueDate et d\'intervalle, trie alphabétiquement par id', () => {
    const cards: CardState[] = [
      { id: 'c_z', ease: 2.5, interval: 5, repetitions: 1, lapses: 0, dueDate: '2026-06-10' },
      { id: 'c_a', ease: 2.5, interval: 5, repetitions: 1, lapses: 0, dueDate: '2026-06-10' },
      { id: 'c_m', ease: 2.5, interval: 5, repetitions: 1, lapses: 0, dueDate: '2026-06-10' },
    ];
    const sorted = sortByPriority(cards, '2026-06-10');
    expect(sorted.map(c => c.id)).toEqual(['c_a', 'c_m', 'c_z']);
  });

  it('ne mute pas le tableau d\'entrée', () => {
    const original: CardState[] = [
      { id: 'b', ease: 2.5, interval: 5, repetitions: 1, lapses: 0, dueDate: '2026-06-10' },
      { id: 'a', ease: 2.5, interval: 5, repetitions: 1, lapses: 0, dueDate: '2026-06-05' },
    ];
    const copy = [...original];
    sortByPriority(original, '2026-06-10');
    expect(original).toEqual(copy);
  });
});

describe('srsEngine — computeSessionStats', () => {
  it('session vide → tout à 0', () => {
    const s = computeSessionStats([]);
    expect(s.correctCount).toBe(0);
    expect(s.incorrectCount).toBe(0);
    expect(s.perfectCount).toBe(0);
    expect(s.accuracy).toBe(0);
    expect(s.averageRating).toBe(0);
  });

  it('toutes les réponses parfaites (5)', () => {
    const s = computeSessionStats([5, 5, 5, 5]);
    expect(s.correctCount).toBe(4);
    expect(s.incorrectCount).toBe(0);
    expect(s.perfectCount).toBe(4);
    expect(s.accuracy).toBe(100);
    expect(s.averageRating).toBe(5);
  });

  it('toutes les réponses incorrectes (0)', () => {
    const s = computeSessionStats([0, 0, 0]);
    expect(s.correctCount).toBe(0);
    expect(s.incorrectCount).toBe(3);
    expect(s.perfectCount).toBe(0);
    expect(s.accuracy).toBe(0);
  });

  it('session mixte', () => {
    const s = computeSessionStats([5, 4, 2, 0, 3]);
    expect(s.correctCount).toBe(3);
    expect(s.incorrectCount).toBe(2);
    expect(s.perfectCount).toBe(1);
    expect(s.accuracy).toBe(60);
    expect(s.averageRating).toBeCloseTo(2.8, 1);
  });

  it('une seule note 3 (limite correcte)', () => {
    const s = computeSessionStats([3]);
    expect(s.correctCount).toBe(1);
    expect(s.incorrectCount).toBe(0);
  });

  it('une seule note 2 (limite incorrecte)', () => {
    const s = computeSessionStats([2]);
    expect(s.correctCount).toBe(0);
    expect(s.incorrectCount).toBe(1);
  });
});

describe('srsEngine — mergeCardStates & mergeCardMaps', () => {
  it('commutativité de mergeCardStates sur au moins 8 paires de cas limites', () => {
    const pairs: [CardState, CardState][] = [
      // 1. Même date et mêmes répétitions mais lapses différents
      [
        { id: 'x', ease: 2.5, interval: 6, repetitions: 2, lapses: 1, dueDate: '2026-06-10', lastReviewedDate: '2026-06-01' },
        { id: 'x', ease: 2.5, interval: 6, repetitions: 2, lapses: 3, dueDate: '2026-06-10', lastReviewedDate: '2026-06-01' },
      ],
      // 2. Tout égal sauf dueDate
      [
        { id: 'x', ease: 2.5, interval: 6, repetitions: 2, lapses: 0, dueDate: '2026-06-10', lastReviewedDate: '2026-06-01' },
        { id: 'x', ease: 2.5, interval: 6, repetitions: 2, lapses: 0, dueDate: '2026-06-15', lastReviewedDate: '2026-06-01' },
      ],
      // 3. Tout égal sauf lapses
      [
        { id: 'x', ease: 2.5, interval: 6, repetitions: 2, lapses: 0, dueDate: '2026-06-10', lastReviewedDate: '2026-06-01' },
        { id: 'x', ease: 2.5, interval: 6, repetitions: 2, lapses: 2, dueDate: '2026-06-10', lastReviewedDate: '2026-06-01' },
      ],
      // 4. Tout identiquement égal
      [
        { id: 'x', ease: 2.5, interval: 6, repetitions: 2, lapses: 1, dueDate: '2026-06-10', lastReviewedDate: '2026-06-01' },
        { id: 'x', ease: 2.5, interval: 6, repetitions: 2, lapses: 1, dueDate: '2026-06-10', lastReviewedDate: '2026-06-01' },
      ],
      // 5. Jamais révisée vs jamais révisée (paramètres différents)
      [
        { id: 'x', ease: 2.5, interval: 0, repetitions: 0, lapses: 0, dueDate: '2026-06-01' },
        { id: 'x', ease: 2.3, interval: 0, repetitions: 0, lapses: 1, dueDate: '2026-06-05' },
      ],
      // 6. Échec récent contre vieil état à 5 répétitions
      [
        { id: 'x', ease: 2.5, interval: 30, repetitions: 5, lapses: 0, dueDate: '2026-07-01', lastReviewedDate: '2026-06-01' },
        { id: 'x', ease: 2.2, interval: 1, repetitions: 0, lapses: 1, dueDate: '2026-06-08', lastReviewedDate: '2026-06-07' },
      ],
      // 7. Carte connue vs carte neuve (toutes deux jamais révisées)
      [
        createCard('x', '2026-06-01', true),
        createCard('x', '2026-06-01', false),
      ],
      // 8. Ease seule différente
      [
        { id: 'x', ease: 2.1, interval: 6, repetitions: 2, lapses: 0, dueDate: '2026-06-10', lastReviewedDate: '2026-06-01' },
        { id: 'x', ease: 2.6, interval: 6, repetitions: 2, lapses: 0, dueDate: '2026-06-10', lastReviewedDate: '2026-06-01' },
      ],
    ];

    pairs.forEach(([a, b]) => {
      expect(mergeCardStates(a, b)).toEqual(mergeCardStates(b, a));
    });
  });

  it('échec récent d\'un appareil contre un vieil état à 5 répétitions : la date la plus récente gagne', () => {
    const oldGood: CardState = { id: 'x', ease: 2.5, interval: 30, repetitions: 5, lapses: 0, dueDate: '2026-07-01', lastReviewedDate: '2026-06-01' };
    const recentFail: CardState = { id: 'x', ease: 2.2, interval: 1, repetitions: 0, lapses: 1, dueDate: '2026-06-08', lastReviewedDate: '2026-06-07' };

    const merged = mergeCardStates(oldGood, recentFail);
    expect(merged).toBe(recentFail);
  });

  it('jamais révisée vs révisée : la carte révisée gagne', () => {
    const neverReviewed: CardState = { id: 'x', ease: 2.5, interval: 0, repetitions: 0, lapses: 0, dueDate: '2026-06-01' };
    const reviewed: CardState = { id: 'x', ease: 2.5, interval: 1, repetitions: 1, lapses: 0, dueDate: '2026-06-02', lastReviewedDate: '2026-06-01' };

    expect(mergeCardStates(neverReviewed, reviewed)).toBe(reviewed);
    expect(mergeCardStates(reviewed, neverReviewed)).toBe(reviewed);
  });

  it('égalité complète : résultat identique et stable', () => {
    const c1: CardState = { id: 'x', ease: 2.5, interval: 5, repetitions: 2, lapses: 0, dueDate: '2026-06-10', lastReviewedDate: '2026-06-05' };
    const c2: CardState = { ...c1 };

    expect(mergeCardStates(c1, c2)).toEqual(c1);
  });

  it('mergeCardMaps gère les entrées undefined et fait l\'union des IDs', () => {
    const map1: Record<string, CardState> = {
      a: { id: 'a', ease: 2.5, interval: 1, repetitions: 1, lapses: 0, dueDate: '2026-06-02', lastReviewedDate: '2026-06-01' }
    };
    const map2: Record<string, CardState> = {
      b: { id: 'b', ease: 2.5, interval: 6, repetitions: 2, lapses: 0, dueDate: '2026-06-08', lastReviewedDate: '2026-06-02' }
    };

    const merged = mergeCardMaps(map1, map2);
    expect(Object.keys(merged).sort()).toEqual(['a', 'b']);
    expect(mergeCardMaps(undefined, map2)).toEqual(map2);
    expect(mergeCardMaps(map1, undefined)).toEqual(map1);
  });
});
