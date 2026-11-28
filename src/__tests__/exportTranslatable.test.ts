// ============================================================
// src/__tests__/exportTranslatable.test.ts
// Export des chaînes traduisibles vers translations-source/
// Exécuté uniquement si process.env.EXPORT_TRANSLATABLE === '1'
// ============================================================

import { describe, it, expect } from '@jest/globals';
import fs from 'fs';
import path from 'path';
import { ALL_LOCAL_LESSONS } from '../content/lessons';

const shouldExport = process.env.EXPORT_TRANSLATABLE === '1';

const describeOrSkip = shouldExport ? describe : describe.skip;

describeOrSkip('Export translatable strings', () => {
  it('génère les fichiers translations-source/module_N.fr.json', () => {
    const outputDir = path.resolve(__dirname, '../../translations-source');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const modulesMap = new Map<string, typeof ALL_LOCAL_LESSONS>();
    ALL_LOCAL_LESSONS.forEach(lesson => {
      const modId = lesson.moduleId;
      if (!modulesMap.has(modId)) {
        modulesMap.set(modId, []);
      }
      modulesMap.get(modId)!.push(lesson);
    });

    let totalModules = 0;
    let totalLessons = 0;
    let totalVocab = 0;
    let totalExercises = 0;

    modulesMap.forEach((lessons, modId) => {
      totalModules++;
      const modData: {
        lessons: Record<string, any>;
        vocab: Record<string, any>;
        exercises: Record<string, any>;
      } = {
        lessons: {},
        vocab: {},
        exercises: {},
      };

      lessons.sort((a, b) => a.order - b.order);

      lessons.forEach(lesson => {
        totalLessons++;
        modData.lessons[lesson.id] = {
          title: lesson.title,
          ...(lesson.description ? { description: lesson.description } : {}),
        };

        if (lesson.discoveryItems) {
          lesson.discoveryItems.forEach(item => {
            totalVocab++;
            const vocabEntry: Record<string, any> = {
              back: item.back,
            };
            if (item.exampleFr) vocabEntry.exampleFr = item.exampleFr;
            if (item.endingNote) vocabEntry.endingNote = item.endingNote;

            vocabEntry._front = item.front;
            if (item.examplePl) vocabEntry._examplePl = item.examplePl;
            vocabEntry._itemType = item.itemType;

            modData.vocab[item.id] = vocabEntry;
          });
        }

        if (lesson.exercises) {
          lesson.exercises.forEach(ex => {
            totalExercises++;
            const exEntry: Record<string, any> = {};

            if (ex.question) exEntry.question = ex.question;
            if (ex.options) exEntry.options = ex.options;
            if (ex.explanation) exEntry.explanation = ex.explanation;
            if (ex.hint) exEntry.hint = ex.hint;
            if (ex.pairs) {
              exEntry.pairs = ex.pairs.map(p => ({ right: p.right }));
            }

            exEntry._type = ex.type;
            if (ex.correctAnswer) exEntry._correctAnswer = ex.correctAnswer;
            if (ex.pairs) exEntry._pairsLeft = ex.pairs.map(p => p.left);

            modData.exercises[ex.id] = exEntry;
          });
        }
      });

      const modNum = modId.split('_')[1] || modId;
      const filePath = path.join(outputDir, `module_${modNum}.fr.json`);
      fs.writeFileSync(filePath, JSON.stringify(modData, null, 2), 'utf-8');
    });

    console.log(`[Export] ${totalModules} modules exportés (${totalLessons} leçons, ${totalVocab} mots/phrases/sons, ${totalExercises} exercices).`);
    expect(totalModules).toBeGreaterThan(0);
  });
});
