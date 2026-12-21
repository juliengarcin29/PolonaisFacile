// ============================================================
// src/__tests__/chapterSteps.test.ts
// Tests unitaires complets pour getChapterSteps et getNextStep
// ============================================================

import { describe, it, expect, jest } from '@jest/globals';

describe('chapterSteps', () => {
  const flagsBoth = { dictationEnabled: true, dialogueEnabled: true };

  it('chapitre avec dictée et dialogue (module_2, drapeaux true)', () => {
    const { getChapterSteps } = require('../utils/chapterSteps');

    const res = getChapterSteps('module_2', [], 'fr', flagsBoth);
    expect(res.regularCount).toBeGreaterThan(0);
    expect(res.steps.some((s: any) => s.kind === 'dictation')).toBe(true);
    expect(res.steps.some((s: any) => s.kind === 'dialogue')).toBe(true);

    const dictationStep = res.steps.find((s: any) => s.kind === 'dictation');
    const dialogueStep = res.steps.find((s: any) => s.kind === 'dialogue');

    expect(dictationStep?.state).toBe('locked');
    expect(dialogueStep?.state).toBe('locked');
  });

  it('chapitre sans dialogue (mock moduleDialogues vide)', () => {
    jest.isolateModules(() => {
      const mockEmptyDlg = {
        ALL_MODULE_DIALOGUES: [],
        getModuleDialogueById: () => undefined,
        getModuleDialogue: () => null,
        getDialogueAudioKey: (line: any) => line.id,
      };
      jest.doMock('../content/dialogues/moduleDialogues', () => mockEmptyDlg);
      jest.doMock('@/content/dialogues/moduleDialogues', () => mockEmptyDlg);

      const { getChapterSteps } = require('../utils/chapterSteps');
      const res = getChapterSteps('module_5', [], 'fr', flagsBoth);
      expect(res.steps.some((s: any) => s.kind === 'dictation')).toBe(true);
      expect(res.steps.some((s: any) => s.kind === 'dialogue')).toBe(false);
    });
  });

  it('module_1 (ni dictée ni dialogue)', () => {
    const { getChapterSteps } = require('../utils/chapterSteps');

    const res = getChapterSteps('module_1', [], 'fr', flagsBoth);
    expect(res.steps.every((s: any) => s.kind === 'lesson')).toBe(true);
  });

  it('drapeaux désactivés (dictée false, dialogue false)', () => {
    const { getChapterSteps } = require('../utils/chapterSteps');

    const res = getChapterSteps('module_2', [], 'fr', { dictationEnabled: false, dialogueEnabled: false });
    expect(res.steps.every((s: any) => s.kind === 'lesson')).toBe(true);
  });

  it('leçons ordinaires faites mais dictée non faite (dictée available, dialogue locked)', () => {
    const { getChapterSteps } = require('../utils/chapterSteps');

    const completedIds = ['lesson_2_1', 'lesson_2_2', 'lesson_2_3', 'lesson_2_4', 'lesson_2_5', 'lesson_2_6', 'lesson_2_7'];
    const res = getChapterSteps('module_2', completedIds, 'fr', flagsBoth);

    const dictationStep = res.steps.find((s: any) => s.kind === 'dictation');
    const dialogueStep = res.steps.find((s: any) => s.kind === 'dialogue');

    expect(dictationStep?.state).toBe('available');
    expect(dialogueStep?.state).toBe('locked');
    expect(res.chapterStatus).toBe('dictation_todo');
  });

  it('dictée faite, dialogue disponible (dialogue available)', () => {
    const { getChapterSteps } = require('../utils/chapterSteps');

    const completedIds = ['lesson_2_1', 'lesson_2_2', 'lesson_2_3', 'lesson_2_4', 'lesson_2_5', 'lesson_2_6', 'lesson_2_7', 'dictation_module_2'];
    const res = getChapterSteps('module_2', completedIds, 'fr', flagsBoth);

    const dictationStep = res.steps.find((s: any) => s.kind === 'dictation');
    const dialogueStep = res.steps.find((s: any) => s.kind === 'dialogue');

    expect(dictationStep?.state).toBe('done');
    expect(dialogueStep?.state).toBe('available');
    expect(res.chapterStatus).toBe('dialogue_todo');
  });

  it('tout fait (progressPercent 100, chapterStatus chapter_done)', () => {
    const { getChapterSteps } = require('../utils/chapterSteps');

    const completedIds = ['lesson_2_1', 'lesson_2_2', 'lesson_2_3', 'lesson_2_4', 'lesson_2_5', 'lesson_2_6', 'lesson_2_7', 'dictation_module_2', 'dialogue_module_2'];
    const res = getChapterSteps('module_2', completedIds, 'fr', flagsBoth);

    expect(res.progressPercent).toBe(100);
    expect(res.chapterStatus).toBe('chapter_done');
  });

  it('getNextStep sur un profil vide, au milieu d\'un chapitre, et à la dictée/au dialogue', () => {
    const { getNextStep } = require('../utils/chapterSteps');

    // 1. Profil vide -> Première leçon du module 1
    const next1 = getNextStep([], 'fr', flagsBoth);
    expect(next1).not.toBeNull();
    expect(next1?.id).toBe('lesson_1_1');

    // 2. Au milieu du module 2
    const completedMid = ['lesson_1_1', 'lesson_1_2', 'lesson_1_3', 'lesson_2_1'];
    const next2 = getNextStep(completedMid, 'fr', flagsBoth);
    expect(next2?.id).toBe('lesson_2_2');

    // 3. À la dictée du module 2
    const completedRegularMod2 = ['lesson_1_1', 'lesson_1_2', 'lesson_1_3', 'lesson_2_1', 'lesson_2_2', 'lesson_2_3', 'lesson_2_4', 'lesson_2_5', 'lesson_2_6', 'lesson_2_7'];
    const next3 = getNextStep(completedRegularMod2, 'fr', flagsBoth);
    expect(next3?.id).toBe('dictation_module_2');

    // 4. Au dialogue du module 2
    const completedDictMod2 = [...completedRegularMod2, 'dictation_module_2'];
    const next4 = getNextStep(completedDictMod2, 'fr', flagsBoth);
    expect(next4?.id).toBe('dialogue_module_2');
    expect(next4?.route).toBe('/module-dialogue/dialogue_module_2');
  });

  it('compteurs globaux sur profil vide et profil avancé (module 2 complété)', () => {
    const { getChapterSteps } = require('../utils/chapterSteps');

    const stepsMod2Empty = getChapterSteps('module_2', [], 'fr', flagsBoth);
    expect(stepsMod2Empty.completedStepsCount).toBe(0);
    expect(stepsMod2Empty.progressPercent).toBe(0);

    const completedAdv = ['lesson_2_1', 'lesson_2_2', 'lesson_2_3', 'lesson_2_4', 'lesson_2_5', 'lesson_2_6', 'lesson_2_7', 'dictation_module_2', 'dialogue_module_2'];
    const stepsMod2Adv = getChapterSteps('module_2', completedAdv, 'fr', flagsBoth);
    expect(stepsMod2Adv.completedStepsCount).toBe(9);
    expect(stepsMod2Adv.progressPercent).toBe(100);
    expect(stepsMod2Adv.chapterStatus).toBe('chapter_done');
  });
});
