// ============================================================
// src/utils/contentText.ts
// Fonctions pures de localisation du contenu pédagogique
// ============================================================

import type { VocabItem, Exercise, Lesson } from '@/types';
import type { ModuleDialogue } from '@/content/dialogues/moduleDialogues';
import {
  EN_MODULE_BUNDLES,
  EN_PHONETICS,
  EN_IPA,
  ModuleBundle,
  VocabTranslation,
  ExerciseTranslation,
  LessonTranslation,
} from '@/content/translations/en';

/**
 * Normalise le code langue d'interface ('en-US' -> 'en', 'fr-FR' -> 'fr').
 * Fallback = 'fr'.
 */
export function normalizeContentLang(lang: string | undefined): string {
  if (!lang) return 'fr';
  const prefix = lang.toLowerCase().split(/[-_]/)[0];
  if (prefix === 'en') return 'en';
  return 'fr';
}

/**
 * Extrait l'identifiant du module à partir d'un ID.
 * Ex: 'v_19_1_01' -> 'module_19', 'ex_2_1_03' -> 'module_2', 'lesson_18_3' -> 'module_18'
 */
export function getModuleIdFromId(id: string): string {
  if (!id) return '';
  const match = id.match(/^(?:v|ex|lesson)_(\d+)_/);
  if (match) {
    return `module_${match[1]}`;
  }
  if (id.startsWith('module_')) {
    return id;
  }
  return '';
}

/**
 * Récupère le bundle de traduction pour une langue et un module donnés.
 */
export function getModuleBundle(lang: string, moduleId: string): ModuleBundle | undefined {
  const normLang = normalizeContentLang(lang);
  if (normLang === 'en') {
    return EN_MODULE_BUNDLES[moduleId];
  }
  return undefined;
}

/**
 * Fonction pure : Résout le texte localisé d'un VocabItem avec un bundle injecté.
 */
export function resolveVocab(
  item: VocabItem,
  lang: string,
  bundle?: ModuleBundle,
  phoneticsDict?: Record<string, string>,
  ipaDict?: Record<string, string>
): VocabItem {
  const normLang = normalizeContentLang(lang);
  if (normLang === 'fr') {
    return item;
  }

  const trans: VocabTranslation | undefined = bundle?.vocab?.[item.id];
  const enPhonetic = phoneticsDict?.[item.id] ?? trans?.phonetic;
  const enIpa = ipaDict?.[item.id];

  return {
    ...item,
    back: trans?.back ?? item.back,
    exampleFr: trans?.exampleFr ?? item.exampleFr,
    endingNote: trans?.endingNote ?? item.endingNote,
    phonetic: enPhonetic ?? '',
    ipa: enIpa ? `[${enIpa}]` : undefined,
  };
}

/**
 * Fonction pure : Résout le texte localisé d'un Exercise avec un bundle injecté.
 */
export function resolveExercise(
  exercise: Exercise,
  lang: string,
  bundle?: ModuleBundle
): Exercise {
  const normLang = normalizeContentLang(lang);
  if (normLang === 'fr') {
    return exercise;
  }

  const trans: ExerciseTranslation | undefined = bundle?.exercises?.[exercise.id];
  if (!trans) return exercise;

  // 1. Question, explication et hint
  const question = trans.question ?? exercise.question;
  const explanation = trans.explanation ?? exercise.explanation;
  const hint = trans.hint ?? exercise.hint;

  // 2. Options et correctAnswer par dérivation d'index (tout ou rien)
  let options = exercise.options;
  let correctAnswer = exercise.correctAnswer;

  if (exercise.options && trans.options) {
    if (trans.options.length === exercise.options.length) {
      options = trans.options;
      const correctIdx = exercise.options.indexOf(exercise.correctAnswer);
      if (correctIdx !== -1) {
        correctAnswer = trans.options[correctIdx];
      }
    }
  }

  // 3. Pairs : seule la partie droite (right) est traduite si la longueur correspond
  let pairs = exercise.pairs;
  if (exercise.pairs && trans.pairs) {
    if (trans.pairs.length === exercise.pairs.length) {
      pairs = exercise.pairs.map((p, idx) => ({
        ...p,
        right: trans.pairs?.[idx]?.right ?? p.right,
      }));
    }
  }

  return {
    ...exercise,
    question,
    options,
    correctAnswer,
    explanation,
    hint,
    pairs,
  };
}

/**
 * Fonction pure : Résout le texte localisé d'une Lesson avec un bundle injecté.
 */
export function resolveLesson(
  lesson: Lesson,
  lang: string,
  bundle?: ModuleBundle
): Lesson {
  const normLang = normalizeContentLang(lang);
  if (normLang === 'fr') {
    return lesson;
  }

  const trans: LessonTranslation | undefined = bundle?.lessons?.[lesson.id];
  if (!trans) return lesson;

  return {
    ...lesson,
    title: trans.title ?? lesson.title,
    description: trans.description ?? lesson.description,
  };
}

/**
 * Fonction pure : Résout le texte localisé d'un ModuleDialogue avec un bundle injecté.
 * Repli champ par champ sur le français si la traduction anglaise est absente.
 */
export function resolveModuleDialogue(
  dialogue: ModuleDialogue,
  lang: string,
  bundle?: ModuleBundle
): ModuleDialogue {
  const normLang = normalizeContentLang(lang);
  if (normLang === 'fr') {
    return dialogue;
  }

  const trans = bundle?.dialogues?.[dialogue.id];
  if (!trans) return dialogue;

  const titleFr = trans.titleFr ?? dialogue.titleFr;
  const contextFr = trans.contextFr ?? dialogue.contextFr;

  const lines = dialogue.lines.map(line => {
    const lineTrans = trans.lines?.[line.id];
    if (!lineTrans) return line;

    if (line.speaker === 'kasia') {
      return {
        ...line,
        textFr: lineTrans.textFr ?? line.textFr,
      };
    }

    if (line.speaker === 'learner') {
      const choices = line.choices?.map(choice => {
        const choiceTrans = lineTrans.choices?.[choice.id];
        if (!choiceTrans) return choice;

        return {
          ...choice,
          textFr: choiceTrans.textFr ?? choice.textFr,
          whyWrongFr: choiceTrans.whyWrongFr ?? choice.whyWrongFr,
        };
      });

      return { ...line, choices };
    }

    return line;
  });

  return { ...dialogue, titleFr, contextFr, lines };
}

// ── Wrappers pratiques automatisés par ID ─────────────────────

export function getVocabText(item: VocabItem, lang: string): VocabItem {
  const normLang = normalizeContentLang(lang);
  if (normLang === 'fr') return item;
  const moduleId = item.moduleId || getModuleIdFromId(item.id);
  const bundle = getModuleBundle(normLang, moduleId);
  return resolveVocab(item, normLang, bundle, EN_PHONETICS, EN_IPA);
}

export function getExerciseText(exercise: Exercise, lang: string): Exercise {
  const normLang = normalizeContentLang(lang);
  if (normLang === 'fr') return exercise;
  const moduleId = getModuleIdFromId(exercise.id);
  const bundle = getModuleBundle(normLang, moduleId);
  return resolveExercise(exercise, normLang, bundle);
}

export function getLessonText(lesson: Lesson, lang: string): Lesson {
  const normLang = normalizeContentLang(lang);
  if (normLang === 'fr') return lesson;
  const moduleId = lesson.moduleId || getModuleIdFromId(lesson.id);
  const bundle = getModuleBundle(normLang, moduleId);
  return resolveLesson(lesson, normLang, bundle);
}

export function getModuleDialogueText(dialogue: ModuleDialogue, lang: string): ModuleDialogue {
  const normLang = normalizeContentLang(lang);
  if (normLang === 'fr') return dialogue;
  const bundle = getModuleBundle(normLang, dialogue.moduleId);
  return resolveModuleDialogue(dialogue, normLang, bundle);
}
