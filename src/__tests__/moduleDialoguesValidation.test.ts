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

  it('dialogue_module_2 contient 5 répliques de Kasia et 5 tours de l\'élève', () => {
    const kasiaLines = DIALOGUE_MODULE_2.lines.filter(l => l.speaker === 'kasia');
    const learnerLines = DIALOGUE_MODULE_2.lines.filter(l => l.speaker === 'learner');

    expect(kasiaLines.length).toBe(5);
    expect(learnerLines.length).toBe(5);
  });

  it('cohérence des prénoms : "Julien" partout, AUCUNE occurrence de "Marc"', () => {
    ALL_MODULE_DIALOGUES.forEach(dlg => {
      const frDlg = getModuleDialogueText(dlg, 'fr');
      const enDlg = getModuleDialogueText(dlg, 'en');

      // Vérifier absence de "Marc" dans toutes les données FR et EN
      const strFr = JSON.stringify(frDlg);
      const strEn = JSON.stringify(enDlg);
      expect(strFr.includes('Marc')).toBe(false);
      expect(strEn.includes('Marc')).toBe(false);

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

  it('couverture multilingue anglaise (en.json) complète pour dialogue_module_2', () => {
    const bundleEn = getModuleBundle('en', 'module_2');
    expect(bundleEn).toBeDefined();
    expect(bundleEn?.dialogues).toBeDefined();

    const trans = bundleEn?.dialogues?.[DIALOGUE_MODULE_2.id];
    expect(trans).toBeDefined();
    expect(trans?.titleFr).toBeDefined();
    expect(trans?.contextFr).toBeDefined();

    DIALOGUE_MODULE_2.lines.forEach(line => {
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
});
