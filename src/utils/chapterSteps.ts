// ============================================================
// src/utils/chapterSteps.ts
// Fonctions pures pour l'assemblage et le calcul des étapes de chapitre
// ============================================================

import { getLessonsByModule } from '@/content/lessons';
import { getLessonText } from '@/utils/contentText';
import { MODULE_DICTATION_ENABLED, MODULE_DIALOGUE_ENABLED } from '@/config/appConfig';
import { buildModuleDictation, getModuleDictationSize } from '@/utils/dictationBuilder';
import { getModuleDialogue } from '@/content/dialogues/moduleDialogues';

export type StepKind = 'lesson' | 'dictation' | 'dialogue';
export type StepState = 'locked' | 'available' | 'done';
export type ChapterStatus = 'none' | 'dictation_todo' | 'dialogue_todo' | 'chapter_done';

export interface ChapterStep {
  id: string;
  moduleId: string;
  kind: StepKind;
  state: StepState;
  route: string;
  title: string;
  subtitle: string;
  estimatedMinutes?: number;
  difficulty?: string;
  isPremium?: boolean;
}

export interface ChapterStepsResult {
  steps: ChapterStep[];
  regularCount: number;
  regularCompletedCount: number;
  totalStepsCount: number;
  completedStepsCount: number;
  progressPercent: number;
  chapterStatus: ChapterStatus;
}

export interface ChapterStepsOptions {
  dictationEnabled?: boolean;
  dialogueEnabled?: boolean;
}

/**
 * Calcule la liste et les états des étapes d'un chapitre (leçons ordinaires + dictée + dialogue).
 */
export function getChapterSteps(
  moduleId: string,
  completedIds: string[] = [],
  lang: string = 'fr',
  options?: ChapterStepsOptions
): ChapterStepsResult {
  const dictationEnabled = options?.dictationEnabled ?? MODULE_DICTATION_ENABLED;
  const dialogueEnabled = options?.dialogueEnabled ?? MODULE_DIALOGUE_ENABLED;

  const completedSet = new Set(completedIds);
  const rawLessons = getLessonsByModule(moduleId);
  const steps: ChapterStep[] = [];

  const regularCompletedCount = rawLessons.filter(l => completedSet.has(l.id)).length;
  const allRegularDone = rawLessons.length > 0 && regularCompletedCount === rawLessons.length;

  // 1. Leçons ordinaires
  rawLessons.forEach((l, idx) => {
    const isDone = completedSet.has(l.id);
    const isNext = !isDone && idx === regularCompletedCount;
    const localized = getLessonText(l, lang);

    steps.push({
      id: l.id,
      moduleId,
      kind: 'lesson',
      state: isDone ? 'done' : isNext ? 'available' : 'locked',
      route: `/lesson/${l.id}`,
      title: localized.title,
      subtitle: localized.description || l.difficulty,
      estimatedMinutes: l.estimatedMinutes,
      difficulty: l.difficulty,
      isPremium: l.isPremium ?? false,
    });
  });

  // 2. Dictée finale (si active et présente)
  let dictationDone = true;
  let hasDictation = false;

  if (dictationEnabled && moduleId !== 'module_1') {
    const dictationSize = getModuleDictationSize(moduleId);
    if (dictationSize > 0) {
      hasDictation = true;
      const modNum = moduleId.split('_')[1] || moduleId;
      const dictId = `dictation_module_${modNum}`;
      const isDone = completedSet.has(dictId);
      dictationDone = isDone;

      const dictLesson = buildModuleDictation(moduleId, lang);
      const title = dictLesson?.title || (lang.startsWith('en') ? 'Final dictation' : 'Dictée finale');

      steps.push({
        id: dictId,
        moduleId,
        kind: 'dictation',
        state: isDone ? 'done' : allRegularDone ? 'available' : 'locked',
        route: `/lesson/${dictId}`,
        title,
        subtitle: `${dictationSize}`,
        estimatedMinutes: 5,
        difficulty: 'A1',
        isPremium: false,
      });
    }
  }

  // 3. Dialogue final (si actif et présent)
  let dialogueDone = true;
  let hasDialogue = false;
  if (dialogueEnabled && moduleId !== 'module_1') {
    const dialogueData = getModuleDialogue(moduleId, lang);
    if (dialogueData) {
      hasDialogue = true;
      const dlgId = dialogueData.id;
      const isDone = completedSet.has(dlgId);
      dialogueDone = isDone;

      const prereqsDone = allRegularDone && dictationDone;

      steps.push({
        id: dlgId,
        moduleId,
        kind: 'dialogue',
        state: isDone ? 'done' : prereqsDone ? 'available' : 'locked',
        route: `/module-dialogue/${dlgId}`,
        title: dialogueData.titleFr,
        subtitle: 'dialogue_subtitle',
        estimatedMinutes: 5,
        difficulty: 'A1',
        isPremium: false,
      });
    }
  }

  const totalStepsCount = steps.length;
  const completedStepsCount = steps.filter(s => s.state === 'done').length;
  const progressPercent = totalStepsCount > 0 ? Math.min(100, Math.round((completedStepsCount / totalStepsCount) * 100)) : 0;

  const allStepsDone = totalStepsCount > 0 && completedStepsCount === totalStepsCount;

  let chapterStatus: ChapterStatus = 'none';
  if (allStepsDone) {
    chapterStatus = 'chapter_done';
  } else if (hasDialogue && allRegularDone && dictationDone && !dialogueDone) {
    chapterStatus = 'dialogue_todo';
  } else if (hasDictation && allRegularDone && !dictationDone) {
    chapterStatus = 'dictation_todo';
  }

  return {
    steps,
    regularCount: rawLessons.length,
    regularCompletedCount,
    totalStepsCount,
    completedStepsCount,
    progressPercent,
    chapterStatus,
  };
}

/**
 * Renvoie la prochaine étape disponible (non terminée) dans l'ordre des modules 1 à 20.
 */
export function getNextStep(
  completedIds: string[] = [],
  lang: string = 'fr',
  options?: ChapterStepsOptions
): ChapterStep | null {
  for (let i = 1; i <= 20; i++) {
    const modId = `module_${i}`;
    const result = getChapterSteps(modId, completedIds, lang, options);
    const availableStep = result.steps.find(s => s.state === 'available');
    if (availableStep) {
      return availableStep;
    }
  }
  return null;
}
