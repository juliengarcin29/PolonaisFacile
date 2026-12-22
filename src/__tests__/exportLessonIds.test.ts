// ============================================================
// src/__tests__/exportLessonIds.test.ts
// Exportation des cartes discoveryItems du code dans docs/export_ids_code.txt
// ============================================================

import { describe, it, expect } from '@jest/globals';
import * as fs from 'fs';
import * as path from 'path';
import { ALL_LOCAL_LESSONS } from '../content/lessons';

const isExport = process.env.EXPORT_SHEETS === '1';
const testFn = isExport ? it : it.skip;

describe('Exportation des IDs de leçons du code', () => {
  testFn('génère docs/export_ids_code.txt au format lesson_id|id|front|examplePl|phonetic', () => {
    const docsDir = path.join(__dirname, '../../docs');
    if (!fs.existsSync(docsDir)) {
      fs.mkdirSync(docsDir, { recursive: true });
    }

    const lines: string[] = [];

    ALL_LOCAL_LESSONS.forEach(lesson => {
      (lesson.discoveryItems || []).forEach(item => {
        const lessonId = lesson.id;
        const itemId = item.id;
        const front = item.front || '';
        const examplePl = item.examplePl || '';
        const phonetic = item.phonetic || '';
        lines.push(`${lessonId}|${itemId}|${front}|${examplePl}|${phonetic}`);
      });
    });

    const outPath = path.join(docsDir, 'export_ids_code.txt');
    fs.writeFileSync(outPath, lines.join('\n') + '\n', 'utf8');

    console.log(`[EXPORT_LESSON_IDS_OK] Exporte ${lines.length} cartes de découverte dans ${outPath}`);
    expect(lines.length).toBeGreaterThan(0);
  });
});
