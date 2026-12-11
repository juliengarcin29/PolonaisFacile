// ============================================================
// src/content/translations/en/index.ts
// Registre statique des traductions anglaises pour Metro
// ============================================================

import phonetics from './phonetics.json';
import ipa from './ipa.json';
import module_1 from './module_1.json';
import module_2 from './module_2.json';
import module_3 from './module_3.json';
import module_4 from './module_4.json';
import module_5 from './module_5.json';
import module_6 from './module_6.json';
import module_7 from './module_7.json';
import module_8 from './module_8.json';
import module_9 from './module_9.json';
import module_10 from './module_10.json';
import module_11 from './module_11.json';
import module_12 from './module_12.json';
import module_13 from './module_13.json';
import module_14 from './module_14.json';
import module_15 from './module_15.json';
import module_16 from './module_16.json';
import module_17 from './module_17.json';
import module_18 from './module_18.json';
import module_19 from './module_19.json';
import module_20 from './module_20.json';

export interface VocabTranslation {
  back?: string;
  exampleFr?: string;
  endingNote?: string;
  phonetic?: string;
}

export interface ExerciseTranslation {
  question?: string;
  options?: string[];
  explanation?: string;
  hint?: string;
  pairs?: Array<{ right?: string }>;
}

export interface LessonTranslation {
  title?: string;
  description?: string;
}

export interface MarcChoiceTranslation {
  textFr?: string;
  whyWrongFr?: string;
}

export interface ModuleDialogueLineTranslation {
  textFr?: string;
  choices?: Record<string, MarcChoiceTranslation>;
}

export interface ModuleDialogueTranslation {
  titleFr?: string;
  contextFr?: string;
  lines?: Record<string, ModuleDialogueLineTranslation>;
}

export interface ModuleBundle {
  lessons?: Record<string, LessonTranslation>;
  vocab?: Record<string, VocabTranslation>;
  exercises?: Record<string, ExerciseTranslation>;
  dialogues?: Record<string, ModuleDialogueTranslation>;
}

export const EN_PHONETICS: Record<string, string> = phonetics as Record<string, string>;
export const EN_IPA: Record<string, string> = ipa as Record<string, string>;

export const EN_MODULE_BUNDLES: Record<string, ModuleBundle> = {
  module_1: module_1 as ModuleBundle,
  module_2: module_2 as ModuleBundle,
  module_3: module_3 as ModuleBundle,
  module_4: module_4 as ModuleBundle,
  module_5: module_5 as ModuleBundle,
  module_6: module_6 as ModuleBundle,
  module_7: module_7 as ModuleBundle,
  module_8: module_8 as ModuleBundle,
  module_9: module_9 as ModuleBundle,
  module_10: module_10 as ModuleBundle,
  module_11: module_11 as ModuleBundle,
  module_12: module_12 as ModuleBundle,
  module_13: module_13 as ModuleBundle,
  module_14: module_14 as ModuleBundle,
  module_15: module_15 as ModuleBundle,
  module_16: module_16 as ModuleBundle,
  module_17: module_17 as ModuleBundle,
  module_18: module_18 as ModuleBundle,
  module_19: module_19 as ModuleBundle,
  module_20: module_20 as ModuleBundle,
};
