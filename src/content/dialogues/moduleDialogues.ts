// ============================================================
// src/content/dialogues/moduleDialogues.ts
// Schéma et données des Dialogues Récapitulatifs de Module
// ============================================================

import { getModuleDialogueText } from '@/utils/contentText';

export interface MarcChoice {
  id: string;             // Ex: 'dlg_2_02_a' (Id du choix d'affichage)
  textPl: string;         // Phrase de l'élève en polonais
  textFr: string;         // Traduction française (source) / Anglais dans en/*.json
  isCorrect: boolean;     // true pour la bonne réponse (exactement 1 par tour de l'élève)
  whyWrongFr?: string;    // Explication pourquoi c'est faux (uniquement pour les fausses / Anglais dans en/*.json)
}

export type LearnerChoice = MarcChoice;

export interface ModuleDialogueLine {
  id: string;             // Ex: 'dlg_2_01' pour Kasia, 'dlg_2_02' pour l'élève (L'audio d'une ligne est line.id)
  speaker: 'kasia' | 'learner';
  textPl?: string;        // Pour Kasia : phrase polonaise exacte
  textFr?: string;        // Pour Kasia : traduction française (source) / Anglais dans en/*.json
  choices?: MarcChoice[]; // Pour l'élève : exactement 3 propositions (ordre source fixe, mélangé au rendu)
}

export interface ModuleDialogue {
  id: string;             // Ex: 'dialogue_module_2'
  moduleId: string;       // Ex: 'module_2'
  titleFr: string;        // Titre français (source) / Anglais dans en/*.json
  contextFr: string;      // Contexte français (source) / Anglais dans en/*.json
  lines: ModuleDialogueLine[];
}

/**
 * Renvoie la clé audio d'une ligne de dialogue (Kasia ou l'élève).
 * Pour l'élève, cet audio est joué lors de la sélection de la bonne réponse.
 */
export function getDialogueAudioKey(line: ModuleDialogueLine): string {
  return line.id;
}

export const DIALOGUE_MODULE_2: ModuleDialogue = {
  id: 'dialogue_module_2',
  moduleId: 'module_2',
  titleFr: 'Première rencontre',
  contextFr: 'Tu rencontres Kasia à Cracovie.',
  lines: [
    {
      id: 'dlg_2_01',
      speaker: 'kasia',
      textPl: 'Cześć! Jestem Kasia. Jak masz na imię?',
      textFr: "Salut ! Je suis Kasia. Comment tu t'appelles ?",
    },
    {
      id: 'dlg_2_02',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_2_02_a',
          textPl: 'Cześć, jestem Julien. Miło mi!',
          textFr: 'Salut, je suis Julien. Enchanté !',
          isCorrect: true,
        },
        {
          id: 'dlg_2_02_b',
          textPl: 'Do widzenia, Kasiu!',
          textFr: 'Au revoir, Kasia !',
          isCorrect: false,
          whyWrongFr: 'Do widzenia = au revoir : on ne dit pas ça en arrivant.',
        },
        {
          id: 'dlg_2_02_c',
          textPl: 'Dziękuję bardzo!',
          textFr: 'Merci beaucoup !',
          isCorrect: false,
          whyWrongFr: 'Dziękuję = merci : Kasia vient de te demander ton prénom.',
        },
      ],
    },
    {
      id: 'dlg_2_03',
      speaker: 'kasia',
      textPl: 'Miło mi, Julien! Skąd jesteś?',
      textFr: "Enchantée, Julien ! D'où viens-tu ?",
    },
    {
      id: 'dlg_2_04',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_2_04_a',
          textPl: 'Jestem z Francji. A ty?',
          textFr: 'Je viens de France. Et toi ?',
          isCorrect: true,
        },
        {
          id: 'dlg_2_04_b',
          textPl: 'Mieszkam w Krakowie. A ty?',
          textFr: "J'habite à Cracovie. Et toi ?",
          isCorrect: false,
          whyWrongFr: "Mieszkam w… = j'habite à… : Kasia demande d'où tu viens, pas où tu habites.",
        },
        {
          id: 'dlg_2_04_c',
          textPl: 'Nazywam się Julien Dupont.',
          textFr: "Je m'appelle Julien Dupont.",
          isCorrect: false,
          whyWrongFr: "Nazywam się… = je m'appelle… : tu t'es déjà présenté.",
        },
      ],
    },
    {
      id: 'dlg_2_05',
      speaker: 'kasia',
      textPl: 'Jestem z Polski. Mieszkam w Krakowie. Gdzie mieszkasz?',
      textFr: "Je viens de Pologne. J'habite à Cracovie. Et toi, où habites-tu ?",
    },
    {
      id: 'dlg_2_06',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_2_06_a',
          textPl: 'Mieszkam w Paryżu.',
          textFr: "J'habite à Paris.",
          isCorrect: true,
        },
        {
          id: 'dlg_2_06_b',
          textPl: 'Jestem Francuzem.',
          textFr: 'Je suis Français.',
          isCorrect: false,
          whyWrongFr: "Jestem Francuzem = je suis Français : ce n'est pas une adresse.",
        },
        {
          id: 'dlg_2_06_c',
          textPl: 'Nic nie szkodzi.',
          textFr: "Ce n'est pas grave.",
          isCorrect: false,
          whyWrongFr: "Nic nie szkodzi = ce n'est pas grave : ça répond à des excuses.",
        },
      ],
    },
    {
      id: 'dlg_2_07',
      speaker: 'kasia',
      textPl: 'Jak się masz?',
      textFr: 'Comment vas-tu ?',
    },
    {
      id: 'dlg_2_08',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_2_08_a',
          textPl: 'Dobrze, dziękuję. A ty?',
          textFr: 'Bien, merci. Et toi ?',
          isCorrect: true,
        },
        {
          id: 'dlg_2_08_b',
          textPl: 'Przykro mi.',
          textFr: 'Je suis désolé.',
          isCorrect: false,
          whyWrongFr: 'Przykro mi = je suis désolé : ce n\'est pas la réponse à « Comment vas-tu ? ».',
        },
        {
          id: 'dlg_2_08_c',
          textPl: 'Dobranoc, Kasiu!',
          textFr: 'Bonne nuit, Kasia !',
          isCorrect: false,
          whyWrongFr: 'Dobranoc = bonne nuit : on le dit le soir, avant de dormir.',
        },
      ],
    },
    {
      id: 'dlg_2_09',
      speaker: 'kasia',
      textPl: 'Nieźle, dziękuję! Na razie, Julien!',
      textFr: 'Pas mal, merci ! À plus tard, Julien !',
    },
    {
      id: 'dlg_2_10',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_2_10_a',
          textPl: 'Do zobaczenia, Kasiu!',
          textFr: 'À bientôt, Kasia !',
          isCorrect: true,
        },
        {
          id: 'dlg_2_10_b',
          textPl: 'Dzień dobry, Kasiu!',
          textFr: 'Bonjour, Kasia !',
          isCorrect: false,
          whyWrongFr: 'Dzień dobry = bonjour : on le dit en arrivant, pas en partant.',
        },
        {
          id: 'dlg_2_10_c',
          textPl: 'Dobry wieczór, panie Piotrze!',
          textFr: 'Bonsoir, Monsieur Piotr !',
          isCorrect: false,
          whyWrongFr: 'Tu parles à Kasia, pas à pan Piotr.',
        },
      ],
    },
  ],
};

export const ALL_MODULE_DIALOGUES: ModuleDialogue[] = [
  DIALOGUE_MODULE_2,
];

export function getModuleDialogueById(id: string): ModuleDialogue | undefined {
  return ALL_MODULE_DIALOGUES.find(d => d.id === id);
}

/**
 * Récupère un dialogue de module localisé pour un module et une langue donnés.
 * Renvoie null si aucun dialogue n'existe pour ce module.
 */
export function getModuleDialogue(moduleId: string, lang: string = 'fr'): ModuleDialogue | null {
  if (!moduleId || moduleId === 'module_1') {
    return null;
  }
  const modNum = moduleId.split('_')[1] || moduleId;
  const raw = getModuleDialogueById(`dialogue_module_${modNum}`);
  if (!raw) {
    return null;
  }
  return getModuleDialogueText(raw, lang);
}
