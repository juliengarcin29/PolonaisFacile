// ============================================================
// src/content/lessons/index.ts
// Centralisation de toutes les leçons locales
// ============================================================

import type { Lesson } from '@/types';
import { MODULE_1_LESSONS } from './module1';
import { MODULE_2_LESSONS, MODULE_3_LESSONS } from './module2_3';
import { MODULE_4_LESSONS, MODULE_5_LESSONS, MODULE_6_LESSONS, MODULE_7_LESSONS } from './module4_7';
import { MODULE_8_LESSONS } from './module08';
import { MODULE_9_LESSONS } from './module09';
import { MODULE_10_LESSONS } from './module10';
import { MODULE_11_LESSONS } from './module11';
import { MODULE_12_LESSONS } from './module12';
import { MODULE_13_LESSONS } from './module13';
import { MODULE_14_LESSONS } from './module14';
import { MODULE_15_LESSONS } from './module15';
import { MODULE_16_LESSONS } from './module16';
import { MODULE_17_LESSONS } from './module17';
import { MODULE_18_LESSONS } from './module18';
import { MODULE_19_LESSONS } from './module19';
import { MODULE_20_LESSONS } from './module20';

/**
 * Liste complète de toutes les leçons disponibles localement.
 */
export const ALL_LOCAL_LESSONS: Lesson[] = [
  ...MODULE_1_LESSONS,
  ...MODULE_2_LESSONS,
  ...MODULE_3_LESSONS,
  ...MODULE_4_LESSONS,
  ...MODULE_5_LESSONS,
  ...MODULE_6_LESSONS,
  ...MODULE_7_LESSONS,
  ...MODULE_8_LESSONS,
  ...MODULE_9_LESSONS,
  ...MODULE_10_LESSONS,
  ...MODULE_11_LESSONS,
  ...MODULE_12_LESSONS,
  ...MODULE_13_LESSONS,
  ...MODULE_14_LESSONS,
  ...MODULE_15_LESSONS,
  ...MODULE_16_LESSONS,
  ...MODULE_17_LESSONS,
  ...MODULE_18_LESSONS,
  ...MODULE_19_LESSONS,
  ...MODULE_20_LESSONS,
];

import { MODULE_DICTATION_ENABLED } from '@/config/appConfig';
import { buildModuleDictation } from '@/utils/dictationBuilder';

/**
 * Récupère une leçon par son ID unique (y compris les dictées synthétiques de module si activées).
 * @param id L'identifiant de la leçon (ex: 'lesson_1_1' ou 'dictation_module_2')
 * @param lang La langue d'affichage pour les leçons synthétiques (default 'fr')
 * @param seed La graine PRNG optionnelle pour la dictée
 */
export function getLessonById(id: string, lang: string = 'fr', seed: number = 42): Lesson | undefined {
  if (id.startsWith('dictation_module_')) {
    if (!MODULE_DICTATION_ENABLED) return undefined;
    const modNum = id.replace('dictation_module_', '');
    const dictation = buildModuleDictation(`module_${modNum}`, lang, seed);
    return dictation ?? undefined;
  }
  return ALL_LOCAL_LESSONS.find(lesson => lesson.id === id);
}

/**
 * Récupère toutes les leçons d'un module spécifique.
 * @param moduleId L'identifiant du module (ex: 'module_1')
 */
export function getLessonsByModule(moduleId: string): Lesson[] {
  return ALL_LOCAL_LESSONS.filter(lesson => lesson.moduleId === moduleId);
}

// Cache en mémoire par langue pour éviter de re-générer les dictées à chaque appel
const syntheticLessonsCache = new Map<string, Lesson[]>();

/**
 * Récupère la liste de toutes les leçons (y compris les dictées synthétiques de module si activées).
 * Cache le résultat par langue pour éviter de re-générer les dictées à chaque appel.
 */
export function getAllLessonsWithSynthetic(lang: string = 'fr'): Lesson[] {
  if (!MODULE_DICTATION_ENABLED) return ALL_LOCAL_LESSONS;

  const normLang = lang.toLowerCase().startsWith('en') ? 'en' : 'fr';
  if (syntheticLessonsCache.has(normLang)) {
    return syntheticLessonsCache.get(normLang)!;
  }

  const result: Lesson[] = [];
  for (let i = 1; i <= 20; i++) {
    const modId = `module_${i}`;
    const lessons = getLessonsByModule(modId);
    result.push(...lessons);
    const dictation = buildModuleDictation(modId, normLang);
    if (dictation) {
      result.push(dictation);
    }
  }

  syntheticLessonsCache.set(normLang, result);
  return result;
}
