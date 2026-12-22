// ============================================================
// src/__tests__/exportDialogueSheets.test.ts
// Génération automatique des fiches d'enregistrement audio des dialogues
// ============================================================

import { describe, it, expect } from '@jest/globals';
import * as fs from 'fs';
import * as path from 'path';
import { ALL_MODULE_DIALOGUES } from '../content/dialogues/moduleDialogues';

const isExport = process.env.EXPORT_SHEETS === '1';
const testFn = isExport ? it : it.skip;

describe('Génération des fiches d\'enregistrement audio des dialogues', () => {
  testFn('exporte dialogue_NN.md, listes/dialogue_NN.txt et RECAP.md pour les modules 2 à 20', () => {
    const baseDir = path.join(__dirname, '../../docs/enregistrement_dialogues');
    const listesDir = path.join(baseDir, 'listes');

    if (!fs.existsSync(baseDir)) {
      fs.mkdirSync(baseDir, { recursive: true });
    }
    if (!fs.existsSync(listesDir)) {
      fs.mkdirSync(listesDir, { recursive: true });
    }

    let grandTotalFiles = 0;
    const recapRows: Array<{ modNumStr: string; title: string; partner: string; count: number }> = [];

    ALL_MODULE_DIALOGUES.forEach(dlg => {
      expect(dlg.lines.length).toBeGreaterThanOrEqual(8);

      const modNum = parseInt(dlg.moduleId.replace('module_', ''), 10);
      const modNumStr = modNum < 10 ? `0${modNum}` : `${modNum}`;
      const partnerName = dlg.partnerNameFr || 'Kasia';

      const mdLines: string[] = [];
      mdLines.push(`# Dialogue Module ${modNumStr} : ${dlg.titleFr}`);
      mdLines.push(`**Contexte** : ${dlg.contextFr}\n`);
      mdLines.push(`| N° | Fichier | Qui | À dire | Sens |`);
      mdLines.push(`|---|---|---|---|---|`);

      const txtLines: string[] = [];
      let fileCount = 0;

      dlg.lines.forEach((line, idx) => {
        const num = idx + 1;
        const filename = `${line.id}.mp3`;
        txtLines.push(filename);
        fileCount++;

        if (line.speaker === 'kasia') {
          const textPl = line.textPl ?? '';
          const textFr = line.textFr ?? '';
          mdLines.push(`| ${num} | ${filename} | ${partnerName} | ${textPl} | ${textFr} |`);
        } else {
          // Learner
          const correctChoice = line.choices?.find(c => c.isCorrect);
          const textPl = correctChoice?.textPl ?? '';
          const textFr = correctChoice?.textFr ?? '';
          mdLines.push(`| ${num} | ${filename} | Élève | ${textPl} | ${textFr} |`);
        }
      });

      // Écriture du fichier markdown
      const mdPath = path.join(baseDir, `dialogue_${modNumStr}.md`);
      fs.writeFileSync(mdPath, mdLines.join('\n') + '\n', 'utf8');

      // Écriture de la liste TXT
      const txtPath = path.join(listesDir, `dialogue_${modNumStr}.txt`);
      fs.writeFileSync(txtPath, txtLines.join('\n') + '\n', 'utf8');

      grandTotalFiles += fileCount;
      recapRows.push({
        modNumStr,
        title: dlg.titleFr,
        partner: partnerName,
        count: fileCount,
      });
    });

    // Génération de RECAP.md
    const recapLines: string[] = [];
    recapLines.push(`# Récapitulatif de l'enregistrement des dialogues (Modules 2 à 20)\n`);
    recapLines.push(`| Module | Titre | Interlocuteur | Nombre de fichiers |`);
    recapLines.push(`|---|---|---|---|`);

    recapRows.forEach(row => {
      recapLines.push(`| Module ${row.modNumStr} | ${row.title} | ${row.partner} | ${row.count} |`);
    });

    recapLines.push(`\n**Total général des fichiers audio à enregistrer : ${grandTotalFiles}**`);

    const recapPath = path.join(baseDir, 'RECAP.md');
    fs.writeFileSync(recapPath, recapLines.join('\n') + '\n', 'utf8');

    console.log(`[EXPORT_DIALOGUES_OK] ${ALL_MODULE_DIALOGUES.length} dialogues exportés. Total fichiers: ${grandTotalFiles}`);
  });
});
