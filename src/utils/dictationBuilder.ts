// ============================================================
// src/utils/dictationBuilder.ts
// Générateur automatique de Dictées de Module à partir de discoveryItems
// ============================================================

import { getLessonsByModule } from '@/content/lessons';
import { getVocabText } from './contentText';
import type { Lesson, Exercise, VocabItem } from '@/types';

export interface EligibleCandidate {
  item: VocabItem;
  lessonId: string;
  wordCount: number;
  examplePl: string;
}

/**
 * PRNG déterministe Mulberry32
 */
function mulberry32(a: number) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Mélange un tableau de manière déterministe avec un PRNG
 */
function shuffleWithPRNG<T>(array: T[], prng: () => number): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(prng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Nettoie et découpe une phrase polonaise en mots (en conservant la ponctuation rattachée).
 */
export function splitSentenceIntoWords(sentence: string): string[] {
  if (!sentence) return [];
  return sentence.trim().split(/\s+/).filter(w => w.length > 0);
}

/**
 * Construit la banque de mots disponibles pour un exercice WordOrder
 * en combinant les mots de la phrase et les intrus optionnels, puis les mélange.
 */
export function buildAvailableWords(exercise: Exercise, rng: () => number = Math.random): string[] {
  if (!exercise || exercise.type !== 'word_order' || !exercise.words) {
    return [];
  }
  const allWords = [...exercise.words, ...(exercise.distractors ?? [])];
  return shuffleWithPRNG(allWords, rng);
}

/**
 * Nettoie un mot pour en faire un intrus (minuscules, sans ponctuation)
 */
function cleanWordForDistractor(word: string): string {
  return word
    .toLowerCase()
    .replace(/[.,/#!?$%\^&\*;:\{\}=\-_`~()«»"’'…—–]/g, '')
    .trim();
}

/**
 * Extrait les candidats éligibles d'un module (avec repli de 3-8 mots vers 2-9 mots si < 10 phrases)
 */
export function getEligibleCandidates(moduleId: string): { candidates: EligibleCandidate[]; sortedLessons: Lesson[] } {
  if (!moduleId || moduleId === 'module_1') {
    return { candidates: [], sortedLessons: [] };
  }

  const moduleLessons = getLessonsByModule(moduleId);
  if (!moduleLessons || moduleLessons.length === 0) {
    return { candidates: [], sortedLessons: [] };
  }

  const sortedLessons = [...moduleLessons].sort((a, b) => a.order - b.order);

  const collectCandidates = (minWords: number, maxWords: number) => {
    const list: EligibleCandidate[] = [];
    const seenSentences = new Set<string>();

    sortedLessons.forEach(lesson => {
      (lesson.discoveryItems ?? []).forEach(item => {
        if (item.itemType === 'sound') return;
        if (!item.examplePl) return;

        const examplePl = item.examplePl.trim();

        // Exclure les répliques à deux voix avec tiret long '—' ou '–'
        if (examplePl.includes('—') || examplePl.includes('–')) {
          return;
        }

        const normSentence = examplePl.toLowerCase().replace(/[.,!?]/g, '').trim();
        if (seenSentences.has(normSentence)) {
          return;
        }

        const words = splitSentenceIntoWords(examplePl);
        const wordCount = words.length;

        if (wordCount >= minWords && wordCount <= maxWords) {
          seenSentences.add(normSentence);
          list.push({
            item,
            lessonId: lesson.id,
            wordCount,
            examplePl,
          });
        }
      });
    });

    return list;
  };

  // Tentative 1 : 3 à 8 mots
  let candidates = collectCandidates(3, 8);

  // Si < 10 phrases éligibles : élargir au filtre 2 à 9 mots
  if (candidates.length < 10) {
    candidates = collectCandidates(2, 9);
  }

  return { candidates, sortedLessons };
}

/**
 * Calcule rapidement le nombre de phrases N d'une dictée de module (ou 0 si non éligible).
 */
export function getModuleDictationSize(moduleId: string): number {
  const { candidates } = getEligibleCandidates(moduleId);
  const count = candidates.length;
  if (count < 10) return 0;
  return Math.min(15, count);
}

/**
 * Génère dynamiquement une leçon de dictée synthétique pour un module donné.
 */
export function buildModuleDictation(moduleId: string, lang: string = 'fr', seed: number = 42): Lesson | null {
  const { candidates, sortedLessons } = getEligibleCandidates(moduleId);
  const eligibleCount = candidates.length;

  // N = min(15, eligibleCount), minimum 10
  if (eligibleCount < 10) {
    return null;
  }
  const targetN = Math.min(15, eligibleCount);

  const prng = mulberry32(seed);

  // 1. Sélection : au moins 1 phrase par leçon du chapitre (si disponible)
  const candidatesByLesson = new Map<string, EligibleCandidate[]>();
  candidates.forEach(c => {
    if (!candidatesByLesson.has(c.lessonId)) {
      candidatesByLesson.set(c.lessonId, []);
    }
    candidatesByLesson.get(c.lessonId)!.push(c);
  });

  const selectedCandidates: EligibleCandidate[] = [];
  const selectedSet = new Set<string>();

  // Passe 1 : 1 phrase par leçon
  sortedLessons.forEach(lesson => {
    const list = candidatesByLesson.get(lesson.id) ?? [];
    if (list.length > 0 && selectedCandidates.length < targetN) {
      const shuffledList = shuffleWithPRNG(list, prng);
      const picked = shuffledList[0];
      selectedCandidates.push(picked);
      selectedSet.add(picked.item.id);
    }
  });

  // Passe 2 : complément aléatoire parmi les candidats restants du chapitre
  const remainingCandidates = candidates.filter(c => !selectedSet.has(c.item.id));
  const shuffledRemaining = shuffleWithPRNG(remainingCandidates, prng);

  for (const cand of shuffledRemaining) {
    if (selectedCandidates.length >= targetN) break;
    selectedCandidates.push(cand);
  }

  // Mélanger l'ordre final des N exercices choisis
  const finalCandidates = shuffleWithPRNG(selectedCandidates, prng);

  // 2. Extraire la banque globale de mots du chapitre pour les intrus
  const allChapterWords: string[] = [];
  candidates.forEach(c => {
    splitSentenceIntoWords(c.examplePl).forEach(w => {
      const cleaned = cleanWordForDistractor(w);
      if (cleaned.length > 1) {
        allChapterWords.push(cleaned);
      }
    });
  });

  // 3. Construction des exercices word_order en mode écoute
  const isEn = lang.toLowerCase().startsWith('en');
  const questionPrompt = isEn
    ? 'Listen, then put the words in order (watch out for distractors!)'
    : "Écoute, puis remets les mots dans l'ordre (attention aux intrus !)";

  const exercises: Exercise[] = finalCandidates.map((cand) => {
    const targetWords = splitSentenceIntoWords(cand.examplePl);
    const targetCleanWords = new Set(targetWords.map(w => cleanWordForDistractor(w)));

    // Nombre d'intrus : 2 si <= 4 mots, 3 sinon
    const distractorCount = cand.wordCount <= 4 ? 2 : 3;

    // Sélectionner des intrus valides non présents dans la phrase cible
    const validPool = Array.from(new Set(allChapterWords.filter(w => !targetCleanWords.has(w))));
    const shuffledPool = shuffleWithPRNG(validPool, prng);
    const distractors = shuffledPool.slice(0, distractorCount);

    const localizedItem = getVocabText(cand.item, lang);
    const translation = localizedItem.exampleFr || localizedItem.back || cand.examplePl;

    return {
      id: `ex_${cand.item.id}_dictation`,
      type: 'word_order',
      question: questionPrompt,
      correctAnswer: cand.examplePl,
      words: targetWords,
      distractors,
      isAudioPrompt: true,
      audioText: cand.examplePl,
      audioKey: `${cand.item.id}_example`,
      explanation: `${cand.examplePl} = ${translation}`,
      xpReward: 1,
    };
  });

  const modNum = moduleId.split('_')[1] || moduleId;
  const dictationTitle = isEn ? 'Final dictation' : 'Dictée finale';
  const dictationDesc = isEn
    ? 'Practice your listening skills with key sentences from this chapter.'
    : 'Entraîne ton oreille avec les phrases clés de ce chapitre.';

  return {
    id: `dictation_module_${modNum}`,
    moduleId,
    title: dictationTitle,
    description: dictationDesc,
    type: 'dictation',
    difficulty: sortedLessons[0]?.difficulty || 'A1',
    order: 99,
    xpReward: 10,
    estimatedMinutes: 5,
    isPremium: false,
    tags: ['dictée', 'écoute'],
    exercises,
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
  };
}
