// ============================================================
// src/__tests__/moduleDialoguesValidation.test.ts
// Tests unitaires de validation et couverture des dialogues de module
// ============================================================

import { describe, it, expect } from '@jest/globals';
import * as fs from 'fs';
import * as path from 'path';
import { ALL_MODULE_DIALOGUES, DIALOGUE_MODULE_2, getModuleDialogue } from '../content/dialogues/moduleDialogues';
import { getModuleBundle, getModuleDialogueText } from '../utils/contentText';

describe('Validation des Dialogues de Module', () => {
  it('chaque tour de l\'élève possède exactement 1 bonne réponse et 2 fausses avec whyWrongFr', () => {
    ALL_MODULE_DIALOGUES.forEach(dlg => {
      dlg.lines.forEach(line => {
        if (line.speaker === 'learner') {
          expect(line.choices).toBeDefined();
          expect(line.choices!.length).toBe(3);

          const correctChoices = line.choices!.filter(c => c.isCorrect);
          expect(correctChoices.length).toBe(1);

          const wrongChoices = line.choices!.filter(c => !c.isCorrect);
          expect(wrongChoices.length).toBe(2);

          wrongChoices.forEach(c => {
            expect(c.whyWrongFr).toBeDefined();
            expect(c.whyWrongFr!.trim()).not.toBe('');
          });
        }
      });
    });
  });

  it('structure générale de tous les dialogues : 10 à 12 lignes, alternance stricte Kasia / élève, autant de répliques Kasia que de tours élève', () => {
    ALL_MODULE_DIALOGUES.forEach(dlg => {
      expect(dlg.lines.length).toBeGreaterThanOrEqual(10);
      expect(dlg.lines.length).toBeLessThanOrEqual(12);

      const kasiaLines = dlg.lines.filter(l => l.speaker === 'kasia');
      const learnerLines = dlg.lines.filter(l => l.speaker === 'learner');

      expect(kasiaLines.length).toBe(learnerLines.length);

      // Alternance stricte : lignes impaires (index pairs) = kasia, lignes paires (index impairs) = learner
      dlg.lines.forEach((line, idx) => {
        if (idx % 2 === 0) {
          expect(line.speaker).toBe('kasia');
        } else {
          expect(line.speaker).toBe('learner');
        }
      });
    });
  });

  it('cohérence des prénoms : "Julien" partout, AUCUNE occurrence de "Marc"', () => {
    ALL_MODULE_DIALOGUES.forEach(dlg => {
      const frDlg = getModuleDialogueText(dlg, 'fr');
      const enDlg = getModuleDialogueText(dlg, 'en');

      // Vérifier absence du prénom "Marc" (mot entier) dans toutes les données FR et EN
      const strFr = JSON.stringify(frDlg);
      const strEn = JSON.stringify(enDlg);
      expect(/\bMarc\b/.test(strFr)).toBe(false);
      expect(/\bMarc\b/.test(strEn)).toBe(false);

      // Si textPl contient "Julien", la version FR et EN doivent le contenir
      dlg.lines.forEach(line => {
        const lineFr = frDlg.lines.find(l => l.id === line.id);
        const lineEn = enDlg.lines.find(l => l.id === line.id);

        if (line.speaker === 'kasia') {
          if (line.textPl?.includes('Julien')) {
            expect(lineFr?.textFr).toContain('Julien');
            expect(lineEn?.textFr).toContain('Julien');
          }
        } else if (line.speaker === 'learner' && line.choices) {
          line.choices.forEach(c => {
            const choiceFr = lineFr?.choices?.find(ch => ch.id === c.id);
            const choiceEn = lineEn?.choices?.find(ch => ch.id === c.id);
            if (c.textPl.includes('Julien')) {
              expect(choiceFr?.textFr).toContain('Julien');
              expect(choiceEn?.textFr).toContain('Julien');
            }
          });
        }
      });
    });
  });

  it('couverture multilingue anglaise (en.json) complète pour TOUS les dialogues de module', () => {
    ALL_MODULE_DIALOGUES.forEach(dlg => {
      const bundleEn = getModuleBundle('en', dlg.moduleId);
      expect(bundleEn).toBeDefined();
      expect(bundleEn?.dialogues).toBeDefined();

      const trans = bundleEn?.dialogues?.[dlg.id];
      expect(trans).toBeDefined();
      expect(trans?.titleFr).toBeDefined();
      expect(trans?.contextFr).toBeDefined();

      dlg.lines.forEach(line => {
        const lineTrans = trans?.lines?.[line.id];
        expect(lineTrans).toBeDefined();

        if (line.speaker === 'kasia') {
          expect(lineTrans?.textFr).toBeDefined();
          expect(lineTrans?.textFr?.trim()).not.toBe('');
        } else if (line.speaker === 'learner' && line.choices) {
          expect(lineTrans?.choices).toBeDefined();
          line.choices.forEach(choice => {
            const choiceTrans = lineTrans?.choices?.[choice.id];
            expect(choiceTrans).toBeDefined();
            expect(choiceTrans?.textFr).toBeDefined();
            expect(choiceTrans?.textFr?.trim()).not.toBe('');

            if (!choice.isCorrect) {
              expect(choiceTrans?.whyWrongFr).toBeDefined();
              expect(choiceTrans?.whyWrongFr?.trim()).not.toBe('');
            }
          });
        }
      });
    });
  });

  it('getModuleDialogue : null sans dialogue (ex: module_1), localisé sinon (module_2)', () => {
    expect(getModuleDialogue('module_1')).toBeNull();
    expect(getModuleDialogue('module_99')).toBeNull();

    const frDlg = getModuleDialogue('module_2', 'fr');
    const enDlg = getModuleDialogue('module_2', 'en');

    expect(frDlg).not.toBeNull();
    expect(enDlg).not.toBeNull();

    expect(frDlg!.titleFr).toBe('Première rencontre');
    expect(enDlg!.titleFr).toBe('First meeting');
  });

  it('partnerNameFr : valeur par défaut undefined sur DIALOGUE_MODULE_2 (défaut Kasia)', () => {
    expect(DIALOGUE_MODULE_2.partnerNameFr).toBeUndefined();
  });

  it('getModuleDialogueText : conserve partnerNameFr lors de la localisation en fr et en', () => {
    const dummyDialogue = {
      id: 'dialogue_module_7',
      moduleId: 'module_7',
      titleFr: 'Tante Halina',
      contextFr: 'Contexte',
      partnerNameFr: 'Halina',
      lines: [],
    };

    const frRes = getModuleDialogueText(dummyDialogue, 'fr');
    const enRes = getModuleDialogueText(dummyDialogue, 'en');

    expect(frRes.partnerNameFr).toBe('Halina');
    expect(enRes.partnerNameFr).toBe('Halina');
  });

  it('aucun textPl ne contient de lettre accentuée française (é, è, ê, à, ç, etc.)', () => {
    const frenchAccents = /[éèêàçùûôîïëâü]/i;

    ALL_MODULE_DIALOGUES.forEach(dlg => {
      dlg.lines.forEach(line => {
        if (line.textPl) {
          expect(frenchAccents.test(line.textPl)).toBe(false);
        }
        if (line.choices) {
          line.choices.forEach(choice => {
            expect(frenchAccents.test(choice.textPl)).toBe(false);
          });
        }
      });
    });
  });

  it('toutes les clés t("module_dialogue.xxx") utilisées dans app/module-dialogue/[id].tsx existent dans fr.json et en.json', () => {
    const screenPath = path.join(__dirname, '../../app/module-dialogue/[id].tsx');
    const screenContent = fs.readFileSync(screenPath, 'utf8');

    const frPath = path.join(__dirname, '../locales/fr.json');
    const enPath = path.join(__dirname, '../locales/en.json');

    const frJson = JSON.parse(fs.readFileSync(frPath, 'utf8'));
    const enJson = JSON.parse(fs.readFileSync(enPath, 'utf8'));

    const matches = screenContent.matchAll(/t\(['"]module_dialogue\.([^'"]+)['"](?:,\s*\{[^}]*\})?\)/g);
    const usedKeys = new Set<string>();
    for (const match of matches) {
      usedKeys.add(match[1]);
    }

    expect(usedKeys.size).toBeGreaterThan(0);

    const frModuleDiag = frJson.module_dialogue ?? {};
    const enModuleDiag = enJson.module_dialogue ?? {};

    usedKeys.forEach(key => {
      expect(frModuleDiag[key]).toBeDefined();
      expect(enModuleDiag[key]).toBeDefined();
    });
  });

  it('toutes les leçons (FR et EN) ne contiennent plus "Marc" comme prénom de personnage', () => {
    const { ALL_LOCAL_LESSONS } = require('../content/lessons');
    const { getLessonText } = require('../utils/contentText');

    ALL_LOCAL_LESSONS.forEach((lesson: any) => {
      const frLesson = getLessonText(lesson, 'fr');
      const enLesson = getLessonText(lesson, 'en');

      const frStr = JSON.stringify(frLesson);
      const enStr = JSON.stringify(enLesson);

      const cleanString = (s: string) =>
        s.replace(/marchewka|marchewk[ęa|ą]|marzec|marcu|marché|ne marche pas/gi, '');

      expect(cleanString(frStr).includes('Marc')).toBe(false);
      expect(cleanString(enStr).includes('Marc')).toBe(false);
    });
  });

  it('partnerNameFr est strictly réservé au module_7 ("Halina") et module_16 ("Ewa")', () => {
    ALL_MODULE_DIALOGUES.forEach(dlg => {
      if (dlg.moduleId === 'module_7') {
        expect(dlg.partnerNameFr).toBe('Halina');
      } else if (dlg.moduleId === 'module_16') {
        expect(dlg.partnerNameFr).toBe('Ewa');
      } else {
        expect(dlg.partnerNameFr).toBeUndefined();
      }
    });
  });

  it('aucun titleFr, contextFr ni textFr (FR et EN) ne contient "tata Halina"', () => {
    ALL_MODULE_DIALOGUES.forEach(dlg => {
      const frDlg = getModuleDialogueText(dlg, 'fr');
      const enDlg = getModuleDialogueText(dlg, 'en');

      const strFr = JSON.stringify(frDlg);
      const strEn = JSON.stringify(enDlg);

      expect(strFr.includes('tata Halina')).toBe(false);
      expect(strEn.includes('tata Halina')).toBe(false);
    });
  });

  it('garde-fou règle 5 : tout mauvais choix ayant le même textFr que la bonne réponse doit être répertorié dans KNOWN_GRAMMAR_TRAPS', () => {
    // pièges de grammaire : même sens, forme fautive
    const KNOWN_GRAMMAR_TRAPS = new Set([
      'dlg_5_08_b', 'dlg_5_10_c', 'dlg_6_06_b', 'dlg_7_06_b',
      'dlg_8_04_b', 'dlg_8_06_b', 'dlg_8_06_c', 'dlg_8_08_b',
      'dlg_8_08_c', 'dlg_8_12_c', 'dlg_11_02_b', 'dlg_15_06_c',
      'dlg_18_06_b', 'dlg_18_10_b',
    ]);

    ALL_MODULE_DIALOGUES.forEach(dlg => {
      ['fr', 'en'].forEach(lang => {
        const localized = getModuleDialogueText(dlg, lang);
        localized.lines.forEach(line => {
          if (line.speaker === 'learner' && line.choices) {
            const correctChoice = line.choices.find(c => c.isCorrect);
            if (correctChoice) {
              line.choices.filter(c => !c.isCorrect).forEach(wrong => {
                if (wrong.textFr && wrong.textFr.trim().toLowerCase() === correctChoice.textFr.trim().toLowerCase()) {
                  expect(KNOWN_GRAMMAR_TRAPS.has(wrong.id)).toBe(true);
                }
              });
            }
          }
        });
      });
    });
  });
});
