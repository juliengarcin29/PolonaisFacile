// ============================================================
// src/__tests__/moduleDialoguesVocabulary.test.ts
// Test d'audit du vocabulaire utilisé dans les dialogues de module
// ============================================================

import { describe, it, expect } from '@jest/globals';
import { ALL_MODULE_DIALOGUES } from '../content/dialogues/moduleDialogues';
import { getLessonsByModule } from '../content/lessons';

const isStrict = process.env.STRICT_DIALOGUE_VOCAB === '1';

const WHITELIST = new Set(['kasia', 'kasiu', 'kasi', 'julien', 'dupont']);

function cleanWord(word: string): string {
  return word
    .toLowerCase()
    .replace(/[.,/#!?$%\^&\*;:\{\}=\-_`~()«»"’'…—–]/g, '')
    .trim();
}

describe('Audit du vocabulaire des dialogues de module', () => {
  it('rapport des mots polonais non encore vus dans les leçons précédentes', () => {
    const report: Record<string, string[]> = {};
    let totalUnencountered = 0;

    ALL_MODULE_DIALOGUES.forEach(dialogue => {
      const modNum = parseInt(dialogue.moduleId.split('_')[1] || '2', 10);

      // Collecter tout le vocabulaire cumulé des chapitres 1..N
      const knownWords = new Set<string>();
      for (let m = 1; m <= modNum; m++) {
        const lessons = getLessonsByModule(`module_${m}`);
        lessons.forEach(l => {
          (l.discoveryItems ?? []).forEach(item => {
            if (item.front) {
              item.front.split(/\s+/).forEach(w => knownWords.add(cleanWord(w)));
            }
            if (item.examplePl) {
              item.examplePl.split(/\s+/).forEach(w => knownWords.add(cleanWord(w)));
            }
          });
        });
      }

      // Extraire tous les mots du dialogue
      const dialogueWords = new Set<string>();
      dialogue.lines.forEach(line => {
        if (line.speaker === 'kasia' && line.textPl) {
          line.textPl.split(/\s+/).forEach(w => {
            const cw = cleanWord(w);
            if (cw && !WHITELIST.has(cw)) dialogueWords.add(cw);
          });
        } else if (line.speaker === 'learner' && line.choices) {
          line.choices.forEach(c => {
            if (c.textPl) {
              c.textPl.split(/\s+/).forEach(w => {
                const cw = cleanWord(w);
                if (cw && !WHITELIST.has(cw)) dialogueWords.add(cw);
              });
            }
          });
        }
      });

      const unknownWords: string[] = [];
      dialogueWords.forEach(w => {
        if (!knownWords.has(w)) {
          unknownWords.push(w);
        }
      });

      if (unknownWords.length > 0) {
        report[dialogue.id] = unknownWords;
        totalUnencountered += unknownWords.length;
      }
    });

    console.log('[Vocabulary Audit Report - Module Dialogues]:', JSON.stringify(report, null, 2));

    if (isStrict) {
      expect(totalUnencountered).toBe(0);
    }
  });
});
