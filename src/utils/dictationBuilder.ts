// ============================================================
// src/utils/dictationBuilder.ts
// Générateur automatique de Dictées de Module à partir de discoveryItems
// ============================================================

import { getLessonsByModule } from '@/content/lessons';
import { getVocabText } from './contentText';
import type { Lesson, Exercise, VocabItem } from '@/types';

interface EligibleCandidate {
  item: VocabItem;
  lessonId: string;
  lessonOrder: number;
  wordCount: number;
  examplePl: string;
}

/**
 * Nettoie et découpe une phrase polonaise en mots (en conservant la ponctuation rattachée).
 */
export function splitSentenceIntoWords(sentence: string): string[] {
  if (!sentence) return [];
  return sentence.trim().split(/\s+/).filter(w => w.length > 0);
}

/**
 * Génère dynamiquement une leçon de dictée synthétique pour un module donné.
 */
export function buildModuleDictation(moduleId: string, lang: string = 'fr'): Lesson | null {
  if (!moduleId || moduleId === 'module_1') {
    return null;
  }

  const moduleLessons = getLessonsByModule(moduleId);
  if (!moduleLessons || moduleLessons.length === 0) {
    return null;
  }

  // Trier les leçons par ordre
  moduleLessons.sort((a, b) => a.order - b.order);

  // 1. Récolter tous les candidats éligibles
  const candidates: EligibleCandidate[] = [];
  const seenSentences = new Set<string>();

  moduleLessons.forEach(lesson => {
    (lesson.discoveryItems ?? []).forEach(item => {
      if (item.itemType === 'sound') return;
      if (!item.examplePl) return;

      const examplePl = item.examplePl.trim();

      // Exclure les répliques à deux voix avec tiret long '—' ou '–'
      if (examplePl.includes('—') || examplePl.includes('–')) {
        return;
      }

      // Éliminer les doublons
      const normSentence = examplePl.toLowerCase().replace(/[.,!?]/g, '').trim();
      if (seenSentences.has(normSentence)) {
        return;
      }

      const words = splitSentenceIntoWords(examplePl);
      const wordCount = words.length;

      // Filtre de longueur : 3 à 8 mots (traits d'union acceptés ex: Wi-Fi, e-mail)
      if (wordCount >= 3 && wordCount <= 8) {
        seenSentences.add(normSentence);
        candidates.push({
          item,
          lessonId: lesson.id,
          lessonOrder: lesson.order,
          wordCount,
          examplePl,
        });
      }
    });
  });

  const eligibleCount = candidates.length;
  let targetN = Math.floor(eligibleCount / 2);
  if (targetN > 15) targetN = 15;

  // Seuil minimum : au moins 6 phrases, sinon pas de dictée
  if (targetN < 6) {
    return null;
  }

  // 2. Répartition équitable par leçon
  const lessonCount = moduleLessons.length;
  const maxPerLesson = Math.ceil(targetN / lessonCount) + 1;

  // Grouper les candidats par leçon
  const candidatesByLesson = new Map<string, EligibleCandidate[]>();
  candidates.forEach(c => {
    if (!candidatesByLesson.has(c.lessonId)) {
      candidatesByLesson.set(c.lessonId, []);
    }
    candidatesByLesson.get(c.lessonId)!.push(c);
  });

  const selectedCandidates: EligibleCandidate[] = [];
  const lessonCountsMap = new Map<string, number>();

  // Sélection ordonnée en respectant le plafond par leçon
  for (const lesson of moduleLessons) {
    const list = candidatesByLesson.get(lesson.id) ?? [];
    let countForThisLesson = 0;
    for (const cand of list) {
      if (selectedCandidates.length >= targetN) break;
      if (countForThisLesson >= maxPerLesson) break;
      selectedCandidates.push(cand);
      countForThisLesson++;
    }
    lessonCountsMap.set(lesson.id, countForThisLesson);
  }

  // Si le quota N n'est pas encore atteint, compléter avec les candidats restants jusqu'à N
  if (selectedCandidates.length < targetN) {
    for (const cand of candidates) {
      if (selectedCandidates.length >= targetN) break;
      if (!selectedCandidates.includes(cand)) {
        selectedCandidates.push(cand);
      }
    }
  }

  if (selectedCandidates.length < 6) {
    return null;
  }

  // 3. Construction des exercices word_order en mode écoute
  const isEn = lang.toLowerCase().startsWith('en');
  const questionPrompt = isEn
    ? 'Listen to the sentence, then put the words in order.'
    : "Écoute la phrase puis remets les mots dans l'ordre.";

  const exercises: Exercise[] = selectedCandidates.map((cand) => {
    const localizedItem = getVocabText(cand.item, lang);
    const translation = localizedItem.exampleFr || localizedItem.back || cand.examplePl;
    const words = splitSentenceIntoWords(cand.examplePl);

    return {
      id: `ex_${cand.item.id}_dictation`,
      type: 'word_order',
      question: questionPrompt,
      correctAnswer: cand.examplePl,
      words,
      isAudioPrompt: true,
      audioText: cand.examplePl,
      audioKey: `${cand.item.id}_example`,
      explanation: `${cand.examplePl} = ${translation}`,
      xpReward: 10,
    };
  });

  const modNum = moduleId.split('_')[1] || moduleId;
  const dictationTitle = isEn ? 'Module Dictation' : 'Dictée du module';
  const dictationDesc = isEn
    ? 'Practice your listening skills with sentences from this module.'
    : 'Entraîne ton oreille avec les phrases clés de ce module.';

  return {
    id: `dictation_module_${modNum}`,
    moduleId,
    title: dictationTitle,
    description: dictationDesc,
    type: 'dictation',
    difficulty: moduleLessons[0]?.difficulty || 'A1',
    order: 99, // Placé à la fin
    xpReward: 30,
    estimatedMinutes: 5,
    isPremium: false,
    tags: ['dictée', 'écoute'],
    exercises,
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
  };
}
