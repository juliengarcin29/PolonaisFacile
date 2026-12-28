// ============================================================
// src/__tests__/reviewCardGenerator.test.ts
// Tests unitaires complets pour le générateur de cartes de révision
// ============================================================

import { describe, it, expect } from '@jest/globals';
import {
  getAllReviewItems,
  getReviewItem,
  chooseFormat,
  buildReviewCard,
  buildBonusRound,
  areConfusable,
  CONFUSABLE_PAIRS,
  ReviewItem,
} from '../utils/reviewCardGenerator';

describe('reviewCardGenerator — getAllReviewItems & getReviewItem', () => {
  it('getAllReviewItems(\'fr\') renvoie 735 éléments avec des IDs uniques, sans champ vide', () => {
    const items = getAllReviewItems('fr');
    expect(items.length).toBe(735);

    const ids = new Set<string>();
    items.forEach(item => {
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);

      expect(item.front.trim().length).toBeGreaterThan(0);
      expect(item.back.trim().length).toBeGreaterThan(0);
      expect(item.emoji.trim().length).toBeGreaterThan(0);
    });

    // getReviewItem
    const first = items[0];
    const retrieved = getReviewItem(first.id, 'fr');
    expect(retrieved).toEqual(first);
    expect(getReviewItem('unknown_id', 'fr')).toBeUndefined();
  });

  it('getAllReviewItems(\'en\') renvoie 735 éléments et au moins un back différent du français', () => {
    const frItems = getAllReviewItems('fr');
    const enItems = getAllReviewItems('en');

    expect(enItems.length).toBe(735);

    let hasDifferentBack = false;
    for (let i = 0; i < frItems.length; i++) {
      if (frItems[i].back !== enItems[i].back) {
        hasDifferentBack = true;
        break;
      }
    }
    expect(hasDifferentBack).toBe(true);
  });
});

describe('reviewCardGenerator — Validation exhaustive des 735 cartes (emoji_choice, listen_choice, true_false)', () => {
  const pool = getAllReviewItems('fr');
  const seeds = [100, 200, 300];

  it('vérifie la conformité stricte pour emoji_choice et listen_choice sur 735 cartes', () => {
    seeds.forEach(seed => {
      pool.forEach(card => {
        ['emoji_choice', 'listen_choice'].forEach(format => {
          const res = buildReviewCard(card, format as any, pool, seed);

          expect(res.format).not.toBe('flip');

          expect(res.options).toBeDefined();
          expect(res.options!.length).toBe(3);
          expect(res.correctIndex).toBeGreaterThanOrEqual(0);
          expect(res.correctIndex).toBeLessThan(3);

          const correctOption = res.options![res.correctIndex!];
          expect(correctOption.text).toBe(card.back);

          // Pas de doublons dans les options
          const texts = res.options!.map(o => o.text.trim().toLowerCase());
          expect(new Set(texts).size).toBe(3);

          // Aucun distracteur ne partage emoji, front ou back avec la carte
          res.options!.forEach((opt, idx) => {
            if (idx !== res.correctIndex) {
              const distractor = pool.find(item => item.id === opt.id);
              expect(distractor).toBeDefined();
              expect(distractor!.emoji.trim()).not.toBe(card.emoji.trim());
              expect(distractor!.front.trim().toLowerCase()).not.toBe(card.front.trim().toLowerCase());
              expect(distractor!.back.trim().toLowerCase()).not.toBe(card.back.trim().toLowerCase());
            }
          });
        });
      });
    });
  });

  it('vérifie la conformité stricte pour true_false sur 735 cartes', () => {
    seeds.forEach(seed => {
      pool.forEach(card => {
        const res = buildReviewCard(card, 'true_false', pool, seed);
        expect(res.format).not.toBe('flip');

        expect(res.shownBack).toBeDefined();
        expect(res.isTrue).toBeDefined();

        if (res.isTrue) {
          expect(res.shownBack).toBe(card.back);
        } else {
          expect(res.shownBack!.trim().toLowerCase()).not.toBe(card.back.trim().toLowerCase());
          const matchingItem = pool.find(i => i.back.trim().toLowerCase() === res.shownBack!.trim().toLowerCase());
          expect(matchingItem).toBeDefined();
        }
      });
    });
  });

  it('sur 735 cartes en true_false (graine 100), la part de isTrue === true est comprise entre 40% et 60%', () => {
    let trueCount = 0;
    pool.forEach(card => {
      const res = buildReviewCard(card, 'true_false', pool, 100);
      if (res.isTrue) trueCount++;
    });
    const ratio = trueCount / pool.length;
    expect(ratio).toBeGreaterThanOrEqual(0.40);
    expect(ratio).toBeLessThanOrEqual(0.60);
  });
});

describe('reviewCardGenerator — Déterminisme et indépendance de l\'ordre du pool', () => {
  const pool = getAllReviewItems('fr');
  const firstCard = pool[0];

  it('deux appels identiques donnent un résultat égal (toEqual)', () => {
    const res1 = buildReviewCard(firstCard, 'emoji_choice', pool, 42);
    const res2 = buildReviewCard(firstCard, 'emoji_choice', pool, 42);
    expect(res1).toEqual(res2);
  });

  it('changer la graine change au moins un résultat sur l\'ensemble des 735 cartes', () => {
    let differenceFound = false;
    for (const card of pool) {
      const res1 = buildReviewCard(card, 'emoji_choice', pool, 42);
      const res2 = buildReviewCard(card, 'emoji_choice', pool, 999);
      if (JSON.stringify(res1) !== JSON.stringify(res2)) {
        differenceFound = true;
        break;
      }
    }
    expect(differenceFound).toBe(true);
  });

  it('changer l\'ordre du pool ne change pas le résultat', () => {
    const reversedPool = [...pool].reverse();
    const res1 = buildReviewCard(firstCard, 'emoji_choice', pool, 42);
    const res2 = buildReviewCard(firstCard, 'emoji_choice', reversedPool, 42);
    expect(res1).toEqual(res2);
  });
});

describe('reviewCardGenerator — Distribution de la bonne réponse et Proximité', () => {
  const pool = getAllReviewItems('fr');

  it('répartition de correctIndex sur 735 cartes : 0, 1, 2 au moins 15% du temps chacun', () => {
    const counts = [0, 0, 0];
    pool.forEach(card => {
      const res = buildReviewCard(card, 'emoji_choice', pool, 12345);
      if (res.correctIndex !== undefined) {
        counts[res.correctIndex]++;
      }
    });

    const total = counts[0] + counts[1] + counts[2];
    expect(counts[0] / total).toBeGreaterThan(0.15);
    expect(counts[1] / total).toBeGreaterThan(0.15);
    expect(counts[2] / total).toBeGreaterThan(0.15);
  });

  it('proximité : pour au moins 90% des cartes avec assez d\'items dans la leçon, distracteurs de la même leçon', () => {
    let eligibleCount = 0;
    let sameLessonDistractorsCount = 0;

    pool.forEach(card => {
      const sameLessonItems = pool.filter(i => i.lessonId === card.lessonId && i.id !== card.id);
      if (sameLessonItems.length >= 3) {
        eligibleCount++;
        const res = buildReviewCard(card, 'emoji_choice', pool, 777);
        if (res.options) {
          const distractors = res.options
            .filter((_, idx) => idx !== res.correctIndex)
            .map(opt => pool.find(item => item.id === opt.id));

          const allSameLesson = distractors.every(d => d && d.lessonId === card.lessonId);
          if (allSameLesson) {
            sameLessonDistractorsCount++;
          }
        }
      }
    });

    const ratio = sameLessonDistractorsCount / eligibleCount;
    expect(ratio).toBeGreaterThanOrEqual(0.90);
  });
});

describe('reviewCardGenerator — Gestion du Repli (Fallback)', () => {
  const pool = getAllReviewItems('fr');
  const card = pool[0];

  it('pool vide → emoji_choice, listen_choice et true_false renvoient format \'flip\'', () => {
    expect(buildReviewCard(card, 'emoji_choice', [], 10).format).toBe('flip');
    expect(buildReviewCard(card, 'listen_choice', [], 10).format).toBe('flip');
    expect(buildReviewCard(card, 'true_false', [], 10).format).toBe('flip');
  });

  it('pool de 1 seul élément (la carte elle-même) → renvoie format \'flip\'', () => {
    expect(buildReviewCard(card, 'emoji_choice', [card], 10).format).toBe('flip');
  });

  it('pool avec distracteurs valides insuffisants (1 seul valide pour choice) → renvoie \'flip\'', () => {
    const invalidTwin = { ...card, id: 'twin_id' };
    const validOne = pool.find(i => i.id !== card.id)!;
    expect(buildReviewCard(card, 'emoji_choice', [card, invalidTwin, validOne], 10).format).toBe('flip');
  });

  it('format \'flip\' fonctionne même avec un pool vide', () => {
    const res = buildReviewCard(card, 'flip', [], 10);
    expect(res.format).toBe('flip');
    expect(res.cardId).toBe(card.id);
    expect(res.front).toBe(card.front);
  });

  it('match_round passé à buildReviewCard lance une erreur explicite', () => {
    expect(() => buildReviewCard(card, 'match_round' as any, pool, 10)).toThrow(
      /Format 'match_round' is not supported/
    );
  });
});

describe('reviewCardGenerator — Cas réels de doublons (noc & emojis répétés)', () => {
  const pool = getAllReviewItems('fr');

  it('carte "noc" (v_13_1_02) : v_15_1_05 n\'est jamais choisie comme distracteur', () => {
    const noc13 = pool.find(i => i.id === 'v_13_1_02')!;
    expect(noc13).toBeDefined();

    for (let seed = 1; seed <= 20; seed++) {
      const res = buildReviewCard(noc13, 'emoji_choice', pool, seed);
      if (res.options) {
        const ids = res.options.map(o => o.id);
        expect(ids.includes('v_15_1_05')).toBe(false);
      }
    }
  });

  it('leçons avec emojis doublés : aucun choix ne partage l\'emoji de la bonne réponse', () => {
    const duplicateLessonIds = ['lesson_9_1', 'lesson_9_2', 'lesson_12_4', 'lesson_13_4', 'lesson_14_1', 'lesson_14_8', 'lesson_17_2', 'lesson_18_7'];

    duplicateLessonIds.forEach(lessonId => {
      const lessonCards = pool.filter(i => i.lessonId === lessonId);
      lessonCards.forEach(card => {
        const res = buildReviewCard(card, 'emoji_choice', pool, 123);
        if (res.options) {
          res.options.forEach((opt, idx) => {
            if (idx !== res.correctIndex) {
              const distractor = pool.find(i => i.id === opt.id)!;
              expect(distractor.emoji.trim()).not.toBe(card.emoji.trim());
            }
          });
        }
      });
    });
  });
});

describe('reviewCardGenerator — CONFUSABLE_PAIRS & areConfusable', () => {
  it('areConfusable est symétrique et renvoie false pour deux IDs non listés', () => {
    expect(areConfusable('v_15_1_03', 'v_15_1_07')).toBe(true);
    expect(areConfusable('v_15_1_07', 'v_15_1_03')).toBe(true);
    expect(areConfusable('v_10_3_03', 'v_10_3_08')).toBe(true);
    expect(areConfusable('v_20_8_01', 'v_20_8_03')).toBe(true);

    expect(areConfusable('v_2_1_01', 'v_2_1_02')).toBe(false);
    expect(areConfusable('v_15_1_03', 'v_15_1_03')).toBe(false);
  });

  it('pour chaque paire confusable (dans les deux sens, graines 1-20, formats emoji_choice, listen_choice, true_false), l\'autre item n\'apparaît jamais', () => {
    const pool = getAllReviewItems('fr');
    const formats: ('emoji_choice' | 'listen_choice' | 'true_false')[] = ['emoji_choice', 'listen_choice', 'true_false'];

    CONFUSABLE_PAIRS.forEach(([idA, idB]) => {
      const itemA = pool.find(i => i.id === idA);
      const itemB = pool.find(i => i.id === idB);

      if (itemA && itemB) {
        const directions = [
          { target: itemA, other: itemB },
          { target: itemB, other: itemA },
        ];

        directions.forEach(({ target, other }) => {
          formats.forEach(fmt => {
            for (let seed = 1; seed <= 20; seed++) {
              const res = buildReviewCard(target, fmt, pool, seed);
              if (res.options) {
                const optionIds = res.options.map(o => o.id);
                expect(optionIds.includes(other.id)).toBe(false);
              }
              if (res.shownBack && res.isTrue === false) {
                expect(res.shownBack.trim().toLowerCase()).not.toBe(other.back.trim().toLowerCase());
              }
            }
          });
        });
      }
    });
  });
});

describe('reviewCardGenerator — chooseFormat', () => {
  it('les 6 combinaisons attendues et alternance', () => {
    expect(chooseFormat('fragile', 0)).toBe('emoji_choice');
    expect(chooseFormat('fragile', 1)).toBe('emoji_choice');

    expect(chooseFormat('medium', 0)).toBe('true_false');
    expect(chooseFormat('medium', 1)).toBe('flip');

    expect(chooseFormat('advanced', 0)).toBe('flip');
    expect(chooseFormat('advanced', 1)).toBe('listen_choice');
  });
});

describe('reviewCardGenerator — buildBonusRound', () => {
  const pool = getAllReviewItems('fr');

  it('construit 4 paires distinctes sur un pool normal', () => {
    const bonus = buildBonusRound(pool, 42);
    expect(bonus).not.toBeNull();
    expect(bonus!.pairs.length).toBe(4);

    const emojis = new Set(bonus!.pairs.map(p => pool.find(i => i.id === p.id)?.emoji.trim()));
    expect(emojis.size).toBe(4);
  });

  it('renvoie null avec 3 cartes', () => {
    expect(buildBonusRound(pool.slice(0, 3), 42)).toBeNull();
  });

  it('renvoie null avec 6 cartes mais seulement 3 distinctes', () => {
    const c1 = pool[0];
    const c2 = pool[1];
    const c3 = pool[2];
    const restricted = [c1, c1, c2, c2, c3, c3];

    expect(buildBonusRound(restricted, 42)).toBeNull();
  });

  it('ne mute pas l\'entrée (Object.freeze)', () => {
    const frozenPool = Object.freeze([...pool]);
    const bonus = buildBonusRound(frozenPool as ReviewItem[], 42);
    expect(bonus).not.toBeNull();
  });
});

describe('reviewCardGenerator — Non-mutation', () => {
  const pool = getAllReviewItems('fr');
  const card = pool[0];

  it('pool et carte passés gelés (Object.freeze) ne provoquent aucune erreur', () => {
    const frozenPool = Object.freeze([...pool]);
    const frozenCard = Object.freeze({ ...card });

    expect(() => buildReviewCard(frozenCard, 'emoji_choice', frozenPool as ReviewItem[], 123)).not.toThrow();
  });
});

const isSampleRun = process.env.REVIEW_SAMPLE === '1';
const testSampleFn = isSampleRun ? it : it.skip;

describe('reviewCardGenerator — Échantillon visuel (REVIEW_SAMPLE)', () => {
  testSampleFn('affiche 9 exemples en français et 2 en anglais', () => {
    const frPool = getAllReviewItems('fr');
    const enPool = getAllReviewItems('en');

    console.log('\n================ EXEMPLES FR (9) ================');
    const frSampleIds = ['v_2_1_01', 'v_5_1_02', 'v_14_1_03'];
    const stages: ('fragile' | 'medium' | 'advanced')[] = ['fragile', 'medium', 'advanced'];

    frSampleIds.forEach((id, idx) => {
      const card = frPool.find(i => i.id === id)!;
      const stage = stages[idx];
      const format1 = chooseFormat(stage, 0);
      const format2 = chooseFormat(stage, 1);
      const cardData1 = buildReviewCard(card, format1, frPool, 50);
      const cardData2 = buildReviewCard(card, format2, frPool, 50);

      console.log(`\n--- [FR] Carte ${id} | Stage: ${stage} | Format 1: ${format1} ---`);
      console.log(JSON.stringify(cardData1, null, 2));
      console.log(`--- [FR] Carte ${id} | Stage: ${stage} | Format 2: ${format2} ---`);
      console.log(JSON.stringify(cardData2, null, 2));
    });

    console.log('\n================ EXEMPLES EN (2) ================');
    const enSampleIds = ['v_2_1_01', 'v_14_1_03'];
    enSampleIds.forEach((id) => {
      const card = enPool.find(i => i.id === id)!;
      const cardData = buildReviewCard(card, 'emoji_choice', enPool, 50);
      console.log(`\n--- [EN] Carte ${id} | Format: emoji_choice ---`);
      console.log(JSON.stringify(cardData, null, 2));
    });
  });
});

const auditEnv = process.env.REVIEW_AUDIT || '';
const isAuditRun = auditEnv.length > 0;
const testAuditFn = isAuditRun ? it : it.skip;

describe('reviewCardGenerator — Audit approfondi (REVIEW_AUDIT)', () => {
  testAuditFn('audit', () => {
    const frPool = getAllReviewItems('fr');

    // A) Proximité réelle
    if (auditEnv.includes('A')) {
      ['emoji_choice', 'listen_choice'].forEach(format => {
        let eligible = 0;
        let sameLessonCount = 0;

        frPool.forEach(card => {
          const otherLessonItems = frPool.filter(i => i.lessonId === card.lessonId && i.id !== card.id);
          if (otherLessonItems.length >= 3) {
            eligible++;
            const res = buildReviewCard(card, format as any, frPool, 777);
            if (res.options) {
              const distractors = res.options
                .filter((_, idx) => idx !== res.correctIndex)
                .map(opt => frPool.find(i => i.id === opt.id));
              if (distractors.every(d => d && d.lessonId === card.lessonId)) {
                sameLessonCount++;
              }
            }
          }
        });

        const pct = Math.round((sameLessonCount / eligible) * 100);
        console.log(`\n--- [AUDIT A] Proximité (${format}) ---`);
        console.log(`Cartes éligibles : ${eligible}`);
        console.log(`2 distracteurs même leçon : ${sameLessonCount} (${pct}%)`);
      });
    }

    // B) Repli en 'flip' avec pool complet
    if (auditEnv.includes('B')) {
      let flipCount = 0;
      ['emoji_choice', 'listen_choice', 'true_false'].forEach(fmt => {
        frPool.forEach(card => {
          const res = buildReviewCard(card, fmt as any, frPool, 100);
          if (res.format === 'flip') flipCount++;
        });
      });
      console.log(`\n--- [AUDIT B] Cartes repliées en 'flip' avec pool complet ---`);
      console.log(`Nombre de replis : ${flipCount} (attendu : 0)`);
    }

    // C) Paires d'items (A,B) de traductions proches
    const normalizeFr = (s: string): string => {
      return (s || '')
        .toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // sans accents
        .replace(/\([^)]*\)/g, '')                       // sans parenthèses et leur contenu
        .replace(/[.,!?«»“”()—:…\-]/g, ' ')               // sans ponctuation/points de suspension
        .replace(/\s+/g, ' ')
        .trim();
    };

    const isCloseTranslation = (backA: string, backB: string): boolean => {
      const normA = normalizeFr(backA);
      const normB = normalizeFr(backB);
      if (!normA || !normB) return false;
      if (normA === normB) return true;

      const wordsA = new Set(normA.split(' ').filter(w => w.length > 0));
      const wordsB = new Set(normB.split(' ').filter(w => w.length > 0));

      // Ensemble de mots de l'une contenu dans l'autre
      const isAInB = Array.from(wordsA).every(w => wordsB.has(w));
      const isBInA = Array.from(wordsB).every(w => wordsA.has(w));
      if (isAInB || isBInA) return true;

      // Un des deux est "merci" / "salut" / "bonjour" et l'autre commence par le même mot
      const prefixes = ['merci', 'salut', 'bonjour'];
      for (const p of prefixes) {
        if ((normA === p && normB.startsWith(p)) || (normB === p && normA.startsWith(p))) {
          return true;
        }
      }

      return false;
    };

    const closePairs: { itemA: ReviewItem; itemB: ReviewItem; sameLesson: boolean }[] = [];

    for (let i = 0; i < frPool.length; i++) {
      for (let j = i + 1; j < frPool.length; j++) {
        const a = frPool[i];
        const b = frPool[j];
        if (isCloseTranslation(a.back, b.back)) {
          closePairs.push({
            itemA: a,
            itemB: b,
            sameLesson: a.lessonId === b.lessonId,
          });
        }
      }
    }

    if (auditEnv.includes('C')) {
      console.log(`\n--- [AUDIT C] Paires de traductions proches ---`);
      console.log(`Nombre total de paires : ${closePairs.length}`);
      console.log(`80 premières paires :`);
      closePairs.slice(0, 80).forEach((pair, idx) => {
        const sameLesStr = pair.sameLesson ? 'oui' : 'non';
        console.log(`${idx + 1}. ${pair.itemA.id} | ${pair.itemA.front} | ${pair.itemA.back} <-> ${pair.itemB.id} | ${pair.itemB.front} | ${pair.itemB.back} | même leçon ? ${sameLesStr}`);
      });
    }

    // D) Paires d'ids différents ayant le MÊME front
    if (auditEnv.includes('D')) {
      const sameFrontPairs: { itemA: ReviewItem; itemB: ReviewItem }[] = [];
      for (let i = 0; i < frPool.length; i++) {
        for (let j = i + 1; j < frPool.length; j++) {
          const a = frPool[i];
          const b = frPool[j];
          if (a.front.trim().toLowerCase() === b.front.trim().toLowerCase()) {
            sameFrontPairs.push({ itemA: a, itemB: b });
          }
        }
      }

      console.log(`\n--- [AUDIT D] Paires ayant le MÊME front ---`);
      console.log(`Nombre de paires : ${sameFrontPairs.length}`);
      sameFrontPairs.forEach((pair, idx) => {
        console.log(`${idx + 1}. ${pair.itemA.id} (${pair.itemA.lessonId}) | ${pair.itemA.front} | ${pair.itemA.back} <-> ${pair.itemB.id} (${pair.itemB.lessonId}) | ${pair.itemB.front} | ${pair.itemB.back}`);
      });
    }

    // E) Paires C) hors même leçon tirées comme distracteurs
    if (auditEnv.includes('E')) {
      const diffLessonClosePairs = closePairs.filter(p => !p.sameLesson);
      let drawnCount = 0;

      diffLessonClosePairs.forEach(pair => {
        let drawn = false;
        for (let seed = 1; seed <= 20; seed++) {
          // Tester si itemB est tiré comme distracteur de itemA
          const resA = buildReviewCard(pair.itemA, 'emoji_choice', frPool, seed);
          if (resA.options && resA.options.some(o => o.id === pair.itemB.id)) {
            drawn = true;
            break;
          }
          // Tester si itemA est tiré comme distracteur de itemB
          const resB = buildReviewCard(pair.itemB, 'emoji_choice', frPool, seed);
          if (resB.options && resB.options.some(o => o.id === pair.itemA.id)) {
            drawn = true;
            break;
          }
        }
        if (drawn) {
          drawnCount++;
        }
      });

      console.log(`\n--- [AUDIT E] Paires proches (différentes leçons) tirées comme distracteurs ---`);
      console.log(`Paires concernées : ${drawnCount} sur ${diffLessonClosePairs.length}`);
    }

    // F) Même leçon proches & options fautives proches (graines 1 à 20)
    if (auditEnv.includes('F')) {
      const sameLessonClosePairs = closePairs.filter(p => p.sameLesson);

      console.log(`\n--- [AUDIT F] Paires de traductions proches de la MÊME leçon (${sameLessonClosePairs.length}) ---`);
      sameLessonClosePairs.forEach((pair, idx) => {
        console.log(`${idx + 1}. ${pair.itemA.id} | ${pair.itemA.front} | ${pair.itemA.back} <-> ${pair.itemB.id} | ${pair.itemB.front} | ${pair.itemB.back}`);
      });

      console.log(`\n--- [AUDIT F] Options fautives proches de la MÊME leçon (graines 1 à 20) ---`);

      const formats: ('emoji_choice' | 'listen_choice' | 'true_false')[] = ['emoji_choice', 'listen_choice', 'true_false'];

      formats.forEach(fmt => {
        let totalCollisions = 0;
        const examples: { cardId: string; seed: number; wrongOptId: string; wrongText: string; correctText: string }[] = [];

        frPool.forEach(card => {
          for (let seed = 1; seed <= 20; seed++) {
            const res = buildReviewCard(card, fmt, frPool, seed);

            if (fmt === 'emoji_choice' || fmt === 'listen_choice') {
              if (res.options && res.correctIndex !== undefined) {
                res.options.forEach((opt, idx) => {
                  if (idx !== res.correctIndex) {
                    const distractorItem = frPool.find(i => i.id === opt.id);
                    if (distractorItem && distractorItem.lessonId === card.lessonId) {
                      if (isCloseTranslation(card.back, opt.text)) {
                        totalCollisions++;
                        if (examples.length < 15) {
                          examples.push({
                            cardId: card.id,
                            seed,
                            wrongOptId: opt.id,
                            wrongText: opt.text,
                            correctText: card.back,
                          });
                        }
                      }
                    }
                  }
                });
              }
            } else if (fmt === 'true_false') {
              if (res.isTrue === false && res.shownBack) {
                const distractorItem = frPool.find(i => i.back.trim().toLowerCase() === res.shownBack!.trim().toLowerCase());
                if (distractorItem && distractorItem.lessonId === card.lessonId) {
                  if (isCloseTranslation(card.back, res.shownBack)) {
                    totalCollisions++;
                    if (examples.length < 15) {
                      examples.push({
                        cardId: card.id,
                        seed,
                        wrongOptId: distractorItem.id,
                        wrongText: res.shownBack,
                        correctText: card.back,
                      });
                    }
                  }
                }
              }
            }
          }
        });

        console.log(`\nFormat: ${fmt}`);
        console.log(`Total collisions (même leçon & traduction proche): ${totalCollisions}`);
        console.log(`15 premiers exemples:`);
        examples.slice(0, 15).forEach((ex, idx) => {
          console.log(`${idx + 1}. Carte: ${ex.cardId} | graine: ${ex.seed} | bon: "${ex.correctText}" <-> option fautive: ${ex.wrongOptId} ("${ex.wrongText}")`);
        });
      });
    }
  });
});
