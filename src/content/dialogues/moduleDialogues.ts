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
  partnerNameFr?: string; // Nom optionnel de l'interlocuteur (ex: 'Halina', défaut 'Kasia')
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

export const DIALOGUE_MODULE_3: ModuleDialogue = {
  id: 'dialogue_module_3',
  moduleId: 'module_3',
  titleFr: 'Pomocy, policja !',
  contextFr: 'Tu cours dans une rue de Cracovie, l\'air très pressé. Tu aperçois une policière : c\'est Kasia.',
  lines: [
    {
      id: 'dlg_3_01',
      speaker: 'kasia',
      textPl: 'Dzień dobry! Policja.',
      textFr: 'Bonjour ! Police.',
    },
    {
      id: 'dlg_3_02',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_3_02_a',
          textPl: 'Pomocy! Proszę mi pomóc!',
          textFr: 'Au secours ! Aidez-moi, s\'il vous plaît !',
          isCorrect: true,
        },
        {
          id: 'dlg_3_02_b',
          textPl: 'Dobranoc! Proszę mi pomóc!',
          textFr: 'Bonne nuit ! Aidez-moi, s\'il vous plaît !',
          isCorrect: false,
          whyWrongFr: '« Dobranoc » = bonne nuit. Tu as plutôt besoin d\'aide que de sommeil.',
        },
        {
          id: 'dlg_3_02_c',
          textPl: 'Przepraszam, gdzie jest policja?',
          textFr: 'Excusez-moi, où est la police ?',
          isCorrect: false,
          whyWrongFr: 'Elle est juste devant toi : Kasia vient de dire « Policja » !',
        },
      ],
    },
    {
      id: 'dlg_3_03',
      speaker: 'kasia',
      textPl: 'Oczywiście! Co? Gdzie? Kto?',
      textFr: 'Bien sûr ! Quoi ? Où ? Qui ?',
    },
    {
      id: 'dlg_3_04',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_3_04_a',
          textPl: 'Toaleta! Gdzie jest toaleta?',
          textFr: 'Les toilettes ! Où sont les toilettes ?',
          isCorrect: true,
        },
        {
          id: 'dlg_3_04_b',
          textPl: 'Nic nowego.',
          textFr: 'Rien de neuf.',
          isCorrect: false,
          whyWrongFr: '« Rien de neuf » ne répond pas à Quoi ? Où ? Qui ?',
        },
        {
          id: 'dlg_3_04_c',
          textPl: 'Tak, dziękuję.',
          textFr: 'Oui, merci.',
          isCorrect: false,
          whyWrongFr: 'Kasia pose trois questions : « oui, merci » n\'y répond pas.',
        },
      ],
    },
    {
      id: 'dlg_3_05',
      speaker: 'kasia',
      textPl: 'Toaleta? Naprawdę? To jest policja!',
      textFr: 'Les toilettes ? Vraiment ? C\'est la police !',
    },
    {
      id: 'dlg_3_06',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_3_06_a',
          textPl: 'Przepraszam! Nie mówię dobrze po polsku. Toaleta!',
          textFr: 'Pardon ! Je ne parle pas bien polonais. Les toilettes !',
          isCorrect: true,
        },
        {
          id: 'dlg_3_06_b',
          textPl: 'Nie ma problemu! Toaleta!',
          textFr: 'Pas de problème ! Les toilettes !',
          isCorrect: false,
          whyWrongFr: '« Pas de problème » : mais si, il y a un problème, c\'est urgent !',
        },
        {
          id: 'dlg_3_06_c',
          textPl: 'Dobry wieczór! Toaleta!',
          textFr: 'Bonsoir ! Les toilettes !',
          isCorrect: false,
          whyWrongFr: '« Dobry wieczór » = bonsoir. On n\'est pas là pour les salutations.',
        },
      ],
    },
    {
      id: 'dlg_3_07',
      speaker: 'kasia',
      textPl: 'W porządku, w porządku. Toaleta jest tutaj.',
      textFr: 'D\'accord, d\'accord. Les toilettes sont ici.',
    },
    {
      id: 'dlg_3_08',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_3_08_a',
          textPl: 'Dziękuję bardzo!',
          textFr: 'Merci beaucoup !',
          isCorrect: true,
        },
        {
          id: 'dlg_3_08_b',
          textPl: 'Przepraszam!',
          textFr: 'Pardon !',
          isCorrect: false,
          whyWrongFr: 'Kasia t\'aide : on la remercie, on ne s\'excuse pas.',
        },
        {
          id: 'dlg_3_08_c',
          textPl: 'Nie ma za co!',
          textFr: 'De rien !',
          isCorrect: false,
          whyWrongFr: '« Nie ma za co » répond à un merci. C\'est toi qui remercies.',
        },
      ],
    },
    {
      id: 'dlg_3_09',
      speaker: 'kasia',
      textPl: 'Nie ma za co! Jak masz na imię?',
      textFr: 'De rien ! Comment t\'appelles-tu ?',
    },
    {
      id: 'dlg_3_10',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_3_10_a',
          textPl: 'Mam na imię Julien. A ty?',
          textFr: 'Je m\'appelle Julien. Et toi ?',
          isCorrect: true,
        },
        {
          id: 'dlg_3_10_b',
          textPl: 'Jestem Francja.',
          textFr: 'Je suis la France.',
          isCorrect: false,
          whyWrongFr: '« Francja » = la France ! Tu serais le pays tout entier.',
        },
        {
          id: 'dlg_3_10_c',
          textPl: 'Dobrze, dziękuję.',
          textFr: 'Bien, merci.',
          isCorrect: false,
          whyWrongFr: 'On te demande ton prénom (Jak masz na imię ?), pas de tes nouvelles (Jak się masz ?).',
        },
      ],
    },
    {
      id: 'dlg_3_11',
      speaker: 'kasia',
      textPl: 'Jestem Kasia. Miło mi! Wszystko w porządku?',
      textFr: 'Je suis Kasia. Enchantée ! Tout va bien ?',
    },
    {
      id: 'dlg_3_12',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_3_12_a',
          textPl: 'Tak, dziękuję! Do widzenia, Kasiu!',
          textFr: 'Oui, merci ! Au revoir, Kasia !',
          isCorrect: true,
        },
        {
          id: 'dlg_3_12_b',
          textPl: 'Tak sobie… Pomocy!',
          textFr: 'Comme ci, comme ça… Au secours !',
          isCorrect: false,
          whyWrongFr: '« Tak sobie » = comme ci, comme ça. Tu es soulagé, inutile de rappeler à l\'aide !',
        },
        {
          id: 'dlg_3_12_c',
          textPl: 'Przykro mi, Kasiu!',
          textFr: 'Je suis désolé, Kasia !',
          isCorrect: false,
          whyWrongFr: '« Przykro mi » = je suis désolé. Rien à regretter ici.',
        },
      ],
    },
  ],
};

export const DIALOGUE_MODULE_4: ModuleDialogue = {
  id: 'dialogue_module_4',
  moduleId: 'module_4',
  titleFr: 'Un thé, pas une bière !',
  contextFr: 'Tu entres dans un café de Cracovie. Kasia est la serveuse. Elle est très… distraite.',
  lines: [
    {
      id: 'dlg_4_01',
      speaker: 'kasia',
      textPl: 'Dzień dobry! Proszę usiąść tutaj. Menu jest tutaj.',
      textFr: 'Bonjour ! Asseyez-vous ici, s\'il vous plaît. La carte est ici.',
    },
    {
      id: 'dlg_4_02',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_4_02_a',
          textPl: 'Dziękuję. Co pani poleca?',
          textFr: 'Merci. Que me conseillez-vous ?',
          isCorrect: true,
        },
        {
          id: 'dlg_4_02_b',
          textPl: 'Dziękuję. Kto pani poleca?',
          textFr: 'Merci. Qui me conseillez-vous ?',
          isCorrect: false,
          whyWrongFr: '« Kto » = qui. Tu demanderais « Qui me conseillez-vous ? » Pour un plat : « Co » (quoi).',
        },
        {
          id: 'dlg_4_02_c',
          textPl: 'Przepraszam. Nie ma za co.',
          textFr: 'Pardon. De rien.',
          isCorrect: false,
          whyWrongFr: '« Nie ma za co » répond à un merci : personne ne t\'a remercié.',
        },
      ],
    },
    {
      id: 'dlg_4_03',
      speaker: 'kasia',
      textPl: 'Danie dnia to zupa i chleb. Zupa jest super!',
      textFr: 'Le plat du jour, c\'est une soupe et du pain. La soupe est super !',
    },
    {
      id: 'dlg_4_04',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_4_04_a',
          textPl: 'Poproszę danie dnia i herbatę.',
          textFr: 'Je voudrais le plat du jour et un thé.',
          isCorrect: true,
        },
        {
          id: 'dlg_4_04_b',
          textPl: 'Poproszę danie dnia i herbata.',
          textFr: 'Je voudrais le plat du jour et thé.',
          isCorrect: false,
          whyWrongFr: 'Après « Poproszę », « herbata » devient « herbatę ».',
        },
        {
          id: 'dlg_4_04_c',
          textPl: 'Poproszę rachunek!',
          textFr: 'L\'addition, s\'il vous plaît !',
          isCorrect: false,
          whyWrongFr: 'L\'addition ? Tu n\'as encore rien mangé !',
        },
      ],
    },
    {
      id: 'dlg_4_05',
      speaker: 'kasia',
      textPl: 'Herbata z cukrem?',
      textFr: 'Un thé avec du sucre ?',
    },
    {
      id: 'dlg_4_06',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_4_06_a',
          textPl: 'Nie, dziękuję. Bez cukru, proszę.',
          textFr: 'Non, merci. Sans sucre, s\'il vous plaît.',
          isCorrect: true,
        },
        {
          id: 'dlg_4_06_b',
          textPl: 'Tak, poproszę. Bez cukru.',
          textFr: 'Oui, s\'il vous plaît. Sans sucre.',
          isCorrect: false,
          whyWrongFr: '« Tak » (oui) puis « bez cukru » (sans sucre) : tu te contredis.',
        },
        {
          id: 'dlg_4_06_c',
          textPl: 'Nie, dziękuję. Z cukrem.',
          textFr: 'Non, merci. Avec du sucre.',
          isCorrect: false,
          whyWrongFr: '« Nie » (non) puis « z cukrem » (avec sucre) : tu te contredis.',
        },
      ],
    },
    {
      id: 'dlg_4_07',
      speaker: 'kasia',
      textPl: 'Już podaję… Proszę bardzo! Piwo!',
      textFr: 'Je vous l\'apporte… Voilà ! Une bière !',
    },
    {
      id: 'dlg_4_08',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_4_08_a',
          textPl: 'Przepraszam, to jest piwo. Poproszę herbatę.',
          textFr: 'Pardon, c\'est une bière. Je voudrais un thé.',
          isCorrect: true,
        },
        {
          id: 'dlg_4_08_b',
          textPl: 'Super! Poproszę jeszcze jedno piwo!',
          textFr: 'Super ! Je voudrais encore une bière !',
          isCorrect: false,
          whyWrongFr: 'Tu as commandé un thé, pas de la bière !',
        },
        {
          id: 'dlg_4_08_c',
          textPl: 'Dziękuję, nie ma za co!',
          textFr: 'Merci, de rien !',
          isCorrect: false,
          whyWrongFr: '« Nie ma za co » = de rien. On ne le dit pas quand on reçoit la mauvaise boisson.',
        },
      ],
    },
    {
      id: 'dlg_4_09',
      speaker: 'kasia',
      textPl: 'Przepraszam! Przykro mi! Już podaję herbatę.',
      textFr: 'Pardon ! Je suis désolée ! Je vous apporte le thé.',
    },
    {
      id: 'dlg_4_10',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_4_10_a',
          textPl: 'Nic nie szkodzi. Dziękuję!',
          textFr: 'Ce n\'est pas grave. Merci !',
          isCorrect: true,
        },
        {
          id: 'dlg_4_10_b',
          textPl: 'Nie ma za co!',
          textFr: 'De rien !',
          isCorrect: false,
          whyWrongFr: '« Nie ma za co » répond à un merci. Face à des excuses : « Nic nie szkodzi ».',
        },
        {
          id: 'dlg_4_10_c',
          textPl: 'Dziękuję! Do widzenia!',
          textFr: 'Merci ! Au revoir !',
          isCorrect: false,
          whyWrongFr: 'Tu n\'as toujours pas ton thé, et tu pars déjà ?',
        },
      ],
    },
    {
      id: 'dlg_4_11',
      speaker: 'kasia',
      textPl: 'Proszę bardzo! Smacznego! Coś jeszcze?',
      textFr: 'Voilà ! Bon appétit ! Autre chose ?',
    },
    {
      id: 'dlg_4_12',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_4_12_a',
          textPl: 'Nie, dziękuję. Poproszę rachunek. Proszę, napiwek!',
          textFr: 'Non, merci. L\'addition, s\'il vous plaît. Voilà, le pourboire !',
          isCorrect: true,
        },
        {
          id: 'dlg_4_12_b',
          textPl: 'Tak, dziękuję. Poproszę rachunek.',
          textFr: 'Oui, merci. L\'addition, s\'il vous plaît.',
          isCorrect: false,
          whyWrongFr: '« Tak » (oui, autre chose) contredit la demande d\'addition.',
        },
        {
          id: 'dlg_4_12_c',
          textPl: 'Nie, dziękuję. Smacznego!',
          textFr: 'Non, merci. Bon appétit !',
          isCorrect: false,
          whyWrongFr: '« Smacznego » est ce que dit le serveur. Pour partir : « Poproszę rachunek ».',
        },
      ],
    },
  ],
};

export const DIALOGUE_MODULE_5: ModuleDialogue = {
  id: 'dialogue_module_5',
  moduleId: 'module_5',
  titleFr: 'Un dîner chez Kasia',
  contextFr: 'Kasia t\'invite à dîner chez elle. Tu es affamé, mais très poli.',
  lines: [
    {
      id: 'dlg_5_01',
      speaker: 'kasia',
      textPl: 'Cześć, Julien! Proszę usiąść tutaj. Mam zupę!',
      textFr: 'Salut, Julien ! Assieds-toi ici. J\'ai une soupe !',
    },
    {
      id: 'dlg_5_02',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_5_02_a',
          textPl: 'Super! Uwielbiam zupę!',
          textFr: 'Super ! J\'adore la soupe !',
          isCorrect: true,
        },
        {
          id: 'dlg_5_02_b',
          textPl: 'Nie chcę, dziękuję.',
          textFr: 'Je ne veux pas, merci.',
          isCorrect: false,
          whyWrongFr: 'Tu es affamé et Kasia a cuisiné pour toi : refuser serait impoli.',
        },
        {
          id: 'dlg_5_02_c',
          textPl: 'Nic nie szkodzi!',
          textFr: 'Ce n\'est pas grave !',
          isCorrect: false,
          whyWrongFr: '« Nic nie szkodzi » répond à des excuses ; Kasia ne s\'est pas excusée.',
        },
      ],
    },
    {
      id: 'dlg_5_03',
      speaker: 'kasia',
      textPl: 'Smacznego! Jak zupa?',
      textFr: 'Bon appétit ! Comment est la soupe ?',
    },
    {
      id: 'dlg_5_04',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_5_04_a',
          textPl: 'Zupa bardzo mi smakuje!',
          textFr: 'La soupe me plaît beaucoup !',
          isCorrect: true,
        },
        {
          id: 'dlg_5_04_b',
          textPl: 'Podoba mi się zupa.',
          textFr: 'La soupe me plaît.',
          isCorrect: false,
          whyWrongFr: '« Podoba mi się » = ça me plaît (à regarder, en général). Pour le goût : « Smakuje mi ».',
        },
        {
          id: 'dlg_5_04_c',
          textPl: 'Nie wiem. Co to jest?',
          textFr: 'Je ne sais pas. Qu\'est-ce que c\'est ?',
          isCorrect: false,
          whyWrongFr: 'Pas très aimable : Kasia est fière de sa soupe !',
        },
      ],
    },
    {
      id: 'dlg_5_05',
      speaker: 'kasia',
      textPl: 'Naprawdę? Super! To jest moja ulubiona zupa. Mam jeszcze zupę.',
      textFr: 'Vraiment ? Super ! C\'est ma soupe préférée. J\'ai encore de la soupe.',
    },
    {
      id: 'dlg_5_06',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_5_06_a',
          textPl: 'Super! Chcę jeszcze zupę!',
          textFr: 'Super ! Je veux encore de la soupe !',
          isCorrect: true,
        },
        {
          id: 'dlg_5_06_b',
          textPl: 'Super! Mam jeszcze zupę!',
          textFr: 'Super ! J\'ai encore de la soupe !',
          isCorrect: false,
          whyWrongFr: '« Mam » = j\'ai. C\'est Kasia qui a la soupe, toi tu la veux : « Chcę ».',
        },
        {
          id: 'dlg_5_06_c',
          textPl: 'Przepraszam, nie chcę.',
          textFr: 'Pardon, je ne veux pas.',
          isCorrect: false,
          whyWrongFr: 'Tu viens de dire que tu adores cette soupe !',
        },
      ],
    },
    {
      id: 'dlg_5_07',
      speaker: 'kasia',
      textPl: 'Proszę bardzo! A piwo? Lubisz piwo?',
      textFr: 'Voilà ! Et la bière ? Tu aimes la bière ?',
    },
    {
      id: 'dlg_5_08',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_5_08_a',
          textPl: 'Nie lubię piwa. Lubię kawę.',
          textFr: 'Je n\'aime pas la bière. J\'aime le café.',
          isCorrect: true,
        },
        {
          id: 'dlg_5_08_b',
          textPl: 'Nie lubię piwo. Lubię kawę.',
          textFr: 'Je n\'aime pas bière. J\'aime le café.',
          isCorrect: false,
          whyWrongFr: 'Après « Nie lubię », « piwo » devient « piwa ».',
        },
        {
          id: 'dlg_5_08_c',
          textPl: 'Nie mam piwa. Lubię kawę.',
          textFr: 'Je n\'ai pas de bière. J\'aime le café.',
          isCorrect: false,
          whyWrongFr: '« Nie mam » = je n\'ai pas. Kasia demande ce que tu aimes : « Lubię ».',
        },
      ],
    },
    {
      id: 'dlg_5_09',
      speaker: 'kasia',
      textPl: 'Szkoda! Ja uwielbiam piwo. Mam kawę. Chcesz?',
      textFr: 'Dommage ! Moi, j\'adore la bière. J\'ai du café. Tu en veux ?',
    },
    {
      id: 'dlg_5_10',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_5_10_a',
          textPl: 'Tak, chcę kawę. Z mlekiem, proszę!',
          textFr: 'Oui, je veux du café. Avec du lait, s\'il te plaît !',
          isCorrect: true,
        },
        {
          id: 'dlg_5_10_b',
          textPl: 'Nie, dziękuję. Uwielbiam piwo!',
          textFr: 'Non, merci. J\'adore la bière !',
          isCorrect: false,
          whyWrongFr: 'Tu viens de dire que tu n\'aimes pas la bière !',
        },
        {
          id: 'dlg_5_10_c',
          textPl: 'Tak, chcę kawa. Z mlekiem, proszę!',
          textFr: 'Oui, je veux café. Avec du lait, s\'il te plaît !',
          isCorrect: false,
          whyWrongFr: 'Après « Chcę », « kawa » devient « kawę ».',
        },
      ],
    },
    {
      id: 'dlg_5_11',
      speaker: 'kasia',
      textPl: 'Proszę bardzo! Julien, ty bardzo dobrze mówisz po polsku!',
      textFr: 'Voilà ! Julien, tu parles très bien polonais !',
    },
    {
      id: 'dlg_5_12',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_5_12_a',
          textPl: 'Dziękuję! Umiem trochę po polsku.',
          textFr: 'Merci ! Je me débrouille un peu en polonais.',
          isCorrect: true,
        },
        {
          id: 'dlg_5_12_b',
          textPl: 'Dziękuję! Wiem trochę po polsku.',
          textFr: 'Merci ! Je sais un peu en polonais.',
          isCorrect: false,
          whyWrongFr: '« Wiem » = je sais (un fait). Pour une langue : « Umiem ».',
        },
        {
          id: 'dlg_5_12_c',
          textPl: 'Nie ma za co! Umiem trochę po polsku.',
          textFr: 'De rien ! Je me débrouille un peu en polonais.',
          isCorrect: false,
          whyWrongFr: '« Nie ma za co » répond à un merci. Face à un compliment, on remercie.',
        },
      ],
    },
  ],
};

export const DIALOGUE_MODULE_6: ModuleDialogue = {
  id: 'dialogue_module_6',
  moduleId: 'module_6',
  titleFr: 'La pizza numéro onze',
  contextFr: 'Soirée pizza à Cracovie avec une amie qui ne mange pas de viande. Dans cette pizzeria, les pizzas sont numérotées sur la carte. Kasia est la serveuse. Ta fiche : tu prends la n° 4 (avec de la viande), ton amie prend la n° 11 (sans viande), et vous buvez deux bières.',
  lines: [
    {
      id: 'dlg_6_01',
      speaker: 'kasia',
      textPl: 'Dobry wieczór! Proszę usiąść tutaj. Stolik numer sześć.',
      textFr: 'Bonsoir ! Asseyez-vous ici. Table numéro six.',
    },
    {
      id: 'dlg_6_02',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_6_02_a',
          textPl: 'Dziękuję. Poproszę menu.',
          textFr: 'Merci. La carte, s\'il vous plaît.',
          isCorrect: true,
        },
        {
          id: 'dlg_6_02_b',
          textPl: 'Dziękuję. Poproszę rachunek.',
          textFr: 'Merci. L\'addition, s\'il vous plaît.',
          isCorrect: false,
          whyWrongFr: 'Tu viens d\'arriver : l\'addition viendra beaucoup plus tard.',
        },
        {
          id: 'dlg_6_02_c',
          textPl: 'Do widzenia. Poproszę menu.',
          textFr: 'Au revoir. La carte, s\'il vous plaît.',
          isCorrect: false,
          whyWrongFr: '« Do widzenia » = au revoir ; tu viens d\'arriver.',
        },
      ],
    },
    {
      id: 'dlg_6_03',
      speaker: 'kasia',
      textPl: 'Proszę bardzo! Numer cztery jest super!',
      textFr: 'Voilà ! Le numéro quatre est super !',
    },
    {
      id: 'dlg_6_04',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_6_04_a',
          textPl: 'Super! Poproszę numer cztery. Czy numer jedenaście jest bez mięsa?',
          textFr: 'Super ! Je prends le numéro quatre. Le numéro onze est-il sans viande ?',
          isCorrect: true,
        },
        {
          id: 'dlg_6_04_b',
          textPl: 'Super! Poproszę numer dwa. Czy numer jedenaście jest bez mięsa?',
          textFr: 'Super ! Je prends le numéro deux. Le numéro onze est-il sans viande ?',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu prends la n° 4, pas la n° 2.',
        },
        {
          id: 'dlg_6_04_c',
          textPl: 'Super! Poproszę numer cztery. Czy numer siedem jest bez mięsa?',
          textFr: 'Super ! Je prends le numéro quatre. Le numéro sept est-il sans viande ?',
          isCorrect: false,
          whyWrongFr: 'Ton amie prend la n° 11, pas la n° 7.',
        },
      ],
    },
    {
      id: 'dlg_6_05',
      speaker: 'kasia',
      textPl: 'Tak, numer jedenaście jest bez mięsa. Coś jeszcze?',
      textFr: 'Oui, le numéro onze est sans viande. Autre chose ?',
    },
    {
      id: 'dlg_6_06',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_6_06_a',
          textPl: 'Tak! Poproszę numer jedenaście i dwa piwa.',
          textFr: 'Oui ! Je voudrais le numéro onze et deux bières.',
          isCorrect: true,
        },
        {
          id: 'dlg_6_06_b',
          textPl: 'Tak! Poproszę numer jedenaście i dwie piwa.',
          textFr: 'Oui ! Je voudrais le numéro onze et deux bières.',
          isCorrect: false,
          whyWrongFr: '« Piwo » est neutre : « dwa piwa ».',
        },
        {
          id: 'dlg_6_06_c',
          textPl: 'Tak! Poproszę numer jedenaście i trzy piwa.',
          textFr: 'Oui ! Je voudrais le numéro onze et trois bières.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : deux bières, pas trois.',
        },
      ],
    },
    {
      id: 'dlg_6_07',
      speaker: 'kasia',
      textPl: 'Numer cztery, numer dwanaście i dwa piwa. Dobrze?',
      textFr: 'Numéro quatre, numéro douze et deux bières. C\'est bon ?',
    },
    {
      id: 'dlg_6_08',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_6_08_a',
          textPl: 'Nie, nie dwanaście. Jedenaście!',
          textFr: 'Non, pas douze. Onze !',
          isCorrect: true,
        },
        {
          id: 'dlg_6_08_b',
          textPl: 'Tak, dobrze. Dziękuję!',
          textFr: 'Oui, c\'est bon. Merci !',
          isCorrect: false,
          whyWrongFr: 'Kasia a dit « dwanaście » (12) : ton amie veut la « jedenaście » (11), sans viande.',
        },
        {
          id: 'dlg_6_08_c',
          textPl: 'Nie, nie cztery. Dwanaście!',
          textFr: 'Non, pas quatre. Douze !',
          isCorrect: false,
          whyWrongFr: 'Le quatre était juste : c\'est le douze qui est faux.',
        },
      ],
    },
    {
      id: 'dlg_6_09',
      speaker: 'kasia',
      textPl: 'Ach, przepraszam! Numer jedenaście, bez mięsa.',
      textFr: 'Ah, pardon ! Le numéro onze, sans viande.',
    },
    {
      id: 'dlg_6_10',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_6_10_a',
          textPl: 'Nic nie szkodzi. Dziękuję!',
          textFr: 'Ce n\'est pas grave. Merci !',
          isCorrect: true,
        },
        {
          id: 'dlg_6_10_b',
          textPl: 'Nie ma za co!',
          textFr: 'De rien !',
          isCorrect: false,
          whyWrongFr: '« Nie ma za co » répond à un merci. Face à des excuses : « Nic nie szkodzi ».',
        },
        {
          id: 'dlg_6_10_c',
          textPl: 'Przykro mi!',
          textFr: 'Je suis désolé !',
          isCorrect: false,
          whyWrongFr: '« Przykro mi » = je suis désolé : c\'est Kasia qui s\'est excusée.',
        },
      ],
    },
    {
      id: 'dlg_6_11',
      speaker: 'kasia',
      textPl: 'Proszę bardzo! Numer cztery, numer jedenaście i dwa piwa. Smacznego!',
      textFr: 'Voilà ! Numéro quatre, numéro onze et deux bières. Bon appétit !',
    },
    {
      id: 'dlg_6_12',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_6_12_a',
          textPl: 'Dziękuję! Smacznego!',
          textFr: 'Merci ! Bon appétit !',
          isCorrect: true,
        },
        {
          id: 'dlg_6_12_b',
          textPl: 'Poproszę rachunek!',
          textFr: 'L\'addition, s\'il vous plaît !',
          isCorrect: false,
          whyWrongFr: 'Vous n\'avez même pas commencé à manger !',
        },
        {
          id: 'dlg_6_12_c',
          textPl: 'Nie ma za co!',
          textFr: 'De rien !',
          isCorrect: false,
          whyWrongFr: '« Nie ma za co » répond à un merci. Ici, c\'est toi qui remercies.',
        },
      ],
    },
  ],
};

export const DIALOGUE_MODULE_7: ModuleDialogue = {
  id: 'dialogue_module_7',
  moduleId: 'module_7',
  titleFr: 'Ciocia Halina',
  contextFr: 'Tu rencontres Halina, la tante de Kasia, très curieuse. Ta fiche : tu viens de France, tu as un frère et une sœur, tu n\'es pas marié, et tu préfères éviter les présentations arrangées…',
  partnerNameFr: 'Halina',
  lines: [
    {
      id: 'dlg_7_01',
      speaker: 'kasia',
      textPl: 'Dzień dobry! Jestem ciocia Halina. Miło mi!',
      textFr: 'Bonjour ! Je suis tante Halina. Enchantée !',
    },
    {
      id: 'dlg_7_02',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_7_02_a',
          textPl: 'Dzień dobry, pani Halino. Miło mi!',
          textFr: 'Bonjour, Madame Halina. Enchanté !',
          isCorrect: true,
        },
        {
          id: 'dlg_7_02_b',
          textPl: 'Cześć, Halino! Miło mi!',
          textFr: 'Salut, Halina ! Enchanté !',
          isCorrect: false,
          whyWrongFr: 'Avec la tante de Kasia, on dit « pani Halino », pas « Cześć ».',
        },
        {
          id: 'dlg_7_02_c',
          textPl: 'Do widzenia, pani Halino!',
          textFr: 'Au revoir, Madame Halina !',
          isCorrect: false,
          whyWrongFr: '« Do widzenia » = au revoir ; tu viens d\'arriver.',
        },
      ],
    },
    {
      id: 'dlg_7_03',
      speaker: 'kasia',
      textPl: 'Jesteś z Francji? Super! Masz rodzinę?',
      textFr: 'Tu viens de France ? Super ! Tu as de la famille ?',
    },
    {
      id: 'dlg_7_04',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_7_04_a',
          textPl: 'Tak, mam rodzinę. Mam brata i siostrę.',
          textFr: 'Oui, j\'ai de la famille. J\'ai un frère et une sœur.',
          isCorrect: true,
        },
        {
          id: 'dlg_7_04_b',
          textPl: 'Tak, mam rodzinę. Mam dwoje dzieci.',
          textFr: 'Oui, j\'ai de la famille. J\'ai deux enfants.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu n\'as pas d\'enfants.',
        },
        {
          id: 'dlg_7_04_c',
          textPl: 'Nie, nie mam rodzeństwa.',
          textFr: 'Non, je n\'ai pas de frères et sœurs.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu as un frère et une sœur.',
        },
      ],
    },
    {
      id: 'dlg_7_05',
      speaker: 'kasia',
      textPl: 'Brat i siostra! Super! A ty? Jesteś żonaty?',
      textFr: 'Un frère et une sœur ! Super ! Et toi ? Tu es marié ?',
    },
    {
      id: 'dlg_7_06',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_7_06_a',
          textPl: 'Nie, nie jestem żonaty.',
          textFr: 'Non, je ne suis pas marié.',
          isCorrect: true,
        },
        {
          id: 'dlg_7_06_b',
          textPl: 'Nie, nie jestem mężatką.',
          textFr: 'Non, je ne suis pas mariée.',
          isCorrect: false,
          whyWrongFr: '« Mężatką » se dit d\'une femme. Pour un homme : « żonaty ».',
        },
        {
          id: 'dlg_7_06_c',
          textPl: 'Tak, jestem żonaty.',
          textFr: 'Oui, je suis marié.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu n\'es pas marié.',
        },
      ],
    },
    {
      id: 'dlg_7_07',
      speaker: 'kasia',
      textPl: 'Szkoda! Mam córkę. Mieszka w Krakowie. Jest super!',
      textFr: 'Dommage ! J\'ai une fille. Elle habite à Cracovie. Elle est super !',
    },
    {
      id: 'dlg_7_08',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_7_08_a',
          textPl: 'Przepraszam, nie rozumiem. Proszę mówić wolniej!',
          textFr: 'Pardon, je ne comprends pas. Parlez plus lentement, s\'il vous plaît !',
          isCorrect: true,
        },
        {
          id: 'dlg_7_08_b',
          textPl: 'Super! Tak, chcę!',
          textFr: 'Super ! Oui, je veux !',
          isCorrect: false,
          whyWrongFr: '« Tak, chcę ! » est la réponse au mariage… Ta fiche : tu préfères éviter ça !',
        },
        {
          id: 'dlg_7_08_c',
          textPl: 'Naprawdę? Gdzie ona mieszka?',
          textFr: 'Vraiment ? Où habite-t-elle ?',
          isCorrect: false,
          whyWrongFr: 'Tu t\'intéresses : c\'est exactement ce que Halina espère.',
        },
      ],
    },
    {
      id: 'dlg_7_09',
      speaker: 'kasia',
      textPl: 'Wolniej? Dobrze! Moja… córka… mieszka… w… Krakowie!',
      textFr: 'Plus lentement ? D\'accord ! Ma… fille… habite… à… Cracovie !',
    },
    {
      id: 'dlg_7_10',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_7_10_a',
          textPl: 'Rozumiem! Przepraszam, pani Halino. Gdzie jest toaleta?',
          textFr: 'Je comprends ! Pardon, Madame Halina. Où sont les toilettes ?',
          isCorrect: true,
        },
        {
          id: 'dlg_7_10_b',
          textPl: 'Nie rozumiem! Proszę powtórzyć!',
          textFr: 'Je ne comprends pas ! Répétez, s\'il vous plaît !',
          isCorrect: false,
          whyWrongFr: 'Elle va répéter encore plus lentement, et te présenter sa fille !',
        },
        {
          id: 'dlg_7_10_c',
          textPl: 'Dobranoc, pani Halino! Gdzie jest toaleta?',
          textFr: 'Bonne nuit, Madame Halina ! Où sont les toilettes ?',
          isCorrect: false,
          whyWrongFr: '« Dobranoc » = bonne nuit : on est en pleine fête.',
        },
      ],
    },
    {
      id: 'dlg_7_11',
      speaker: 'kasia',
      textPl: 'Toaleta jest tutaj.',
      textFr: 'Les toilettes sont ici.',
    },
    {
      id: 'dlg_7_12',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_7_12_a',
          textPl: 'Dziękuję! Do zobaczenia… może!',
          textFr: 'Merci ! À bientôt… peut-être !',
          isCorrect: true,
        },
        {
          id: 'dlg_7_12_b',
          textPl: 'Super! Gdzie jest pani córka?',
          textFr: 'Super ! Où est votre fille ?',
          isCorrect: false,
          whyWrongFr: 'Tu voulais t\'échapper !',
        },
        {
          id: 'dlg_7_12_c',
          textPl: 'Dobranoc, pani Halino!',
          textFr: 'Bonne nuit, Madame Halina !',
          isCorrect: false,
          whyWrongFr: '« Dobranoc » = bonne nuit. Ce n\'est pas l\'heure.',
        },
      ],
    },
  ],
};

export const DIALOGUE_MODULE_8: ModuleDialogue = {
  id: 'dialogue_module_8',
  moduleId: 'module_8',
  titleFr: 'Trochę ostre !',
  contextFr: 'Marché de Cracovie. Kasia tient un stand de produits régionaux et te fait goûter sa saucisse maison… qui est extrêmement piquante. Ta liste : deux petits pains, du fromage, du jambon, puis six œufs et un kilo de pommes pour une szarlotka (tarte aux pommes polonaise).',
  lines: [
    {
      id: 'dlg_8_01',
      speaker: 'kasia',
      textPl: 'Dzień dobry! Kiełbasa jest świeża! Proszę bardzo, smacznego!',
      textFr: 'Bonjour ! La saucisse est fraîche ! Tenez, bon appétit !',
    },
    {
      id: 'dlg_8_02',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_8_02_a',
          textPl: 'Dziękuję! To jest bardzo ostre!',
          textFr: 'Merci ! C\'est très piquant !',
          isCorrect: true,
        },
        {
          id: 'dlg_8_02_b',
          textPl: 'Dziękuję! To jest bardzo słodkie!',
          textFr: 'Merci ! C\'est très sucré !',
          isCorrect: false,
          whyWrongFr: 'Ça te brûle la langue : ce n\'est pas sucré (« słodkie »).',
        },
        {
          id: 'dlg_8_02_c',
          textPl: 'Dziękuję! To jest bardzo słone!',
          textFr: 'Merci ! C\'est très salé !',
          isCorrect: false,
          whyWrongFr: 'Ce qui te brûle, c\'est le piment, pas le sel.',
        },
      ],
    },
    {
      id: 'dlg_8_03',
      speaker: 'kasia',
      textPl: 'Ostre? Nie, nie! To jest trochę ostre. Bardzo pyszne!',
      textFr: 'Piquante ? Mais non ! Un tout petit peu piquante. Très bonne !',
    },
    {
      id: 'dlg_8_04',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_8_04_a',
          textPl: 'Poproszę butelkę wody!',
          textFr: 'Je voudrais une bouteille d\'eau !',
          isCorrect: true,
        },
        {
          id: 'dlg_8_04_b',
          textPl: 'Poproszę butelka wody!',
          textFr: 'Je voudrais une bouteille d\'eau !',
          isCorrect: false,
          whyWrongFr: 'Après « Poproszę », « butelka » devient « butelkę ».',
        },
        {
          id: 'dlg_8_04_c',
          textPl: 'Poproszę jeszcze jedną kiełbasę!',
          textFr: 'Je voudrais encore une saucisse !',
          isCorrect: false,
          whyWrongFr: 'Tu viens de dire que c\'était trop piquant !',
        },
      ],
    },
    {
      id: 'dlg_8_05',
      speaker: 'kasia',
      textPl: 'Proszę bardzo! Woda. Mam bułki, ser, szynkę…',
      textFr: 'Voilà ! De l\'eau. J\'ai des petits pains, du fromage, du jambon…',
    },
    {
      id: 'dlg_8_06',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_8_06_a',
          textPl: 'Poproszę dwie bułki, ser i szynkę.',
          textFr: 'Je voudrais deux petits pains, du fromage et du jambon.',
          isCorrect: true,
        },
        {
          id: 'dlg_8_06_b',
          textPl: 'Poproszę dwa bułki, ser i szynkę.',
          textFr: 'Je voudrais deux petits pains, du fromage et du jambon.',
          isCorrect: false,
          whyWrongFr: '« Bułka » est féminin : « dwie bułki ».',
        },
        {
          id: 'dlg_8_06_c',
          textPl: 'Poproszę dwie bułki, ser i szynka.',
          textFr: 'Je voudrais deux petits pains, du fromage et du jambon.',
          isCorrect: false,
          whyWrongFr: 'Après « Poproszę », « szynka » devient « szynkę ».',
        },
      ],
    },
    {
      id: 'dlg_8_07',
      speaker: 'kasia',
      textPl: 'Proszę bardzo! Coś jeszcze?',
      textFr: 'Voilà ! Autre chose ?',
    },
    {
      id: 'dlg_8_08',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_8_08_a',
          textPl: 'Tak! Poproszę sześć jajek i kilo jabłek.',
          textFr: 'Oui ! Je voudrais six œufs et un kilo de pommes.',
          isCorrect: true,
        },
        {
          id: 'dlg_8_08_b',
          textPl: 'Tak! Poproszę sześć jajko i kilo jabłek.',
          textFr: 'Oui ! Je voudrais six œufs et un kilo de pommes.',
          isCorrect: false,
          whyWrongFr: 'Après « sześć » (5 et plus), « jajko » devient « jajek ».',
        },
        {
          id: 'dlg_8_08_c',
          textPl: 'Tak! Poproszę sześć jajek i kilo jabłko.',
          textFr: 'Oui ! Je voudrais six œufs et un kilo de pommes.',
          isCorrect: false,
          whyWrongFr: 'Après « kilo », « jabłko » devient « jabłek ».',
        },
      ],
    },
    {
      id: 'dlg_8_09',
      speaker: 'kasia',
      textPl: 'Sześć jajek i kilo jabłek? To na ciasto?',
      textFr: 'Six œufs et un kilo de pommes ? C\'est pour un gâteau ?',
    },
    {
      id: 'dlg_8_10',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_8_10_a',
          textPl: 'Tak, na szarlotkę!',
          textFr: 'Oui, pour une tarte aux pommes polonaise !',
          isCorrect: true,
        },
        {
          id: 'dlg_8_10_b',
          textPl: 'Tak, na jajecznicę!',
          textFr: 'Oui, pour des œufs brouillés !',
          isCorrect: false,
          whyWrongFr: 'Avec des pommes et six œufs, on fait un gâteau, pas des œufs brouillés !',
        },
        {
          id: 'dlg_8_10_c',
          textPl: 'Tak, na zupę!',
          textFr: 'Oui, pour une soupe !',
          isCorrect: false,
          whyWrongFr: 'De la soupe aux pommes et aux œufs ? Plutôt un gâteau !',
        },
      ],
    },
    {
      id: 'dlg_8_11',
      speaker: 'kasia',
      textPl: 'Super! Chcesz jeszcze kiełbasę? Jest trochę ostra!',
      textFr: 'Super ! Tu veux encore de la saucisse ? Elle est un peu piquante !',
    },
    {
      id: 'dlg_8_12',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_8_12_a',
          textPl: 'Nie, dziękuję! Poproszę jeszcze jedną butelkę wody!',
          textFr: 'Non, merci ! Je voudrais encore une bouteille d\'eau !',
          isCorrect: true,
        },
        {
          id: 'dlg_8_12_b',
          textPl: 'Tak, poproszę! Uwielbiam ostre!',
          textFr: 'Oui, s\'il te plaît ! J\'adore le piquant !',
          isCorrect: false,
          whyWrongFr: 'Tu viens de crier que c\'était trop piquant !',
        },
        {
          id: 'dlg_8_12_c',
          textPl: 'Nie, dziękuję! Poproszę jeszcze jedno butelkę wody!',
          textFr: 'Non, merci ! Je voudrais encore une bouteille d\'eau !',
          isCorrect: false,
          whyWrongFr: '« Butelka » est féminin : « jedną butelkę ».',
        },
      ],
    },
  ],
};

export const DIALOGUE_MODULE_9: ModuleDialogue = {
  id: 'dialogue_module_9',
  moduleId: 'module_9',
  titleFr: 'Pas de monnaie !',
  contextFr: 'Stand de souvenirs sur la place du marché de Cracovie. Tu veux acheter un petit objet en bois pour ta mère. Tu n\'as qu\'un billet de 100 zlotys. Sur le stand, tu vois aussi un petit aimant à 15 zlotys. Kasia tient le stand.',
  lines: [
    {
      id: 'dlg_9_01',
      speaker: 'kasia',
      textPl: 'Dzień dobry! Czy mogę pomóc?',
      textFr: 'Bonjour ! Je peux vous aider ?',
    },
    {
      id: 'dlg_9_02',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_9_02_a',
          textPl: 'Dzień dobry! Ile to kosztuje?',
          textFr: 'Bonjour ! Combien ça coûte ?',
          isCorrect: true,
        },
        {
          id: 'dlg_9_02_b',
          textPl: 'Dzień dobry! Ile płacę?',
          textFr: 'Bonjour ! Combien je paie ?',
          isCorrect: false,
          whyWrongFr: '« Ile płacę ? » = combien je vous dois ? (au moment de payer). Pour un prix : « Ile to kosztuje ? »',
        },
        {
          id: 'dlg_9_02_c',
          textPl: 'Dzień dobry! Czy to jest za darmo?',
          textFr: 'Bonjour ! Est-ce gratuit ?',
          isCorrect: false,
          whyWrongFr: 'Tu espères que ce soit gratuit ? Demande plutôt le prix.',
        },
      ],
    },
    {
      id: 'dlg_9_03',
      speaker: 'kasia',
      textPl: 'Osiemdziesiąt pięć złotych.',
      textFr: 'Quatre-vingt-cinq zlotys.',
    },
    {
      id: 'dlg_9_04',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_9_04_a',
          textPl: 'Dobrze, poproszę to. Mam sto złotych.',
          textFr: 'D\'accord, je prends ça. J\'ai cent zlotys.',
          isCorrect: true,
        },
        {
          id: 'dlg_9_04_b',
          textPl: 'Dobrze, poproszę to. Mam dwieście złotych.',
          textFr: 'D\'accord, je prends ça. J\'ai deux cents zlotys.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu as un billet de cent, pas de deux cents.',
        },
        {
          id: 'dlg_9_04_c',
          textPl: 'Dobrze, poproszę to. Mam pięćdziesiąt złotych.',
          textFr: 'D\'accord, je prends ça. J\'ai cinquante zlotys.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : cent zlotys, pas cinquante.',
        },
      ],
    },
    {
      id: 'dlg_9_05',
      speaker: 'kasia',
      textPl: 'Sto złotych? Przepraszam, nie mam drobnych.',
      textFr: 'Cent zlotys ? Désolée, je n\'ai pas de monnaie.',
    },
    {
      id: 'dlg_9_06',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_9_06_a',
          textPl: 'A to? Ile to kosztuje?',
          textFr: 'Et ça ? Combien ça coûte ?',
          isCorrect: true,
        },
        {
          id: 'dlg_9_06_b',
          textPl: 'Przykro mi, nie mam drobnych!',
          textFr: 'Je suis désolé, je n\'ai pas de monnaie !',
          isCorrect: false,
          whyWrongFr: 'C\'est Kasia qui n\'a pas de monnaie, pas toi.',
        },
        {
          id: 'dlg_9_06_c',
          textPl: 'Nic nie szkodzi. Do widzenia!',
          textFr: 'Ce n\'est pas grave. Au revoir !',
          isCorrect: false,
          whyWrongFr: 'Tu abandonnes ton cadeau : cherche plutôt une solution (l\'aimant à côté !).',
        },
      ],
    },
    {
      id: 'dlg_9_07',
      speaker: 'kasia',
      textPl: 'Piętnaście złotych.',
      textFr: 'Quinze zlotys.',
    },
    {
      id: 'dlg_9_08',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_9_08_a',
          textPl: 'Super! Poproszę to i to. To jest sto złotych!',
          textFr: 'Super ! Je prends ça et ça. Ça fait cent zlotys !',
          isCorrect: true,
        },
        {
          id: 'dlg_9_08_b',
          textPl: 'Super! Poproszę to i to. To jest osiemdziesiąt złotych!',
          textFr: 'Super ! Je prends ça et ça. Ça fait quatre-vingts zlotys !',
          isCorrect: false,
          whyWrongFr: '85 + 15 = 100, pas 80.',
        },
        {
          id: 'dlg_9_08_c',
          textPl: 'Super! Poproszę to i to. To jest sto piętnaście złotych!',
          textFr: 'Super ! Je prends ça et ça. Ça fait cent quinze zlotys !',
          isCorrect: false,
          whyWrongFr: '85 + 15 = 100, pas 115.',
        },
      ],
    },
    {
      id: 'dlg_9_09',
      speaker: 'kasia',
      textPl: 'Tak, sto złotych! Super! Proszę bardzo.',
      textFr: 'Oui, cent zlotys ! Super ! Voilà.',
    },
    {
      id: 'dlg_9_10',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_9_10_a',
          textPl: 'Dziękuję bardzo! Do widzenia!',
          textFr: 'Merci beaucoup ! Au revoir !',
          isCorrect: true,
        },
        {
          id: 'dlg_9_10_b',
          textPl: 'Nie ma za co! Do widzenia!',
          textFr: 'De rien ! Au revoir !',
          isCorrect: false,
          whyWrongFr: '« Nie ma za co » répond à un merci. Ici, c\'est toi qui remercies.',
        },
        {
          id: 'dlg_9_10_c',
          textPl: 'Przepraszam! Do widzenia!',
          textFr: 'Pardon ! Au revoir !',
          isCorrect: false,
          whyWrongFr: 'Tu n\'as rien à te faire pardonner : on remercie.',
        },
      ],
    },
  ],
};

export const DIALOGUE_MODULE_10: ModuleDialogue = {
  id: 'dialogue_module_10',
  moduleId: 'module_10',
  titleFr: 'La caisse automatique',
  contextFr: 'Supermarché de Cracovie. Tu veux utiliser la caisse automatique mais tu ne sais pas comment faire. Kasia est une employée du magasin. Ta fiche : tu as oublié ton sac (les sacs sont payants, demande le prix avant de décider), tu paies par carte sans contact et tu veux le ticket.',
  lines: [
    {
      id: 'dlg_10_01',
      speaker: 'kasia',
      textPl: 'Dzień dobry! Kasa samoobsługowa jest tutaj.',
      textFr: 'Bonjour ! La caisse automatique est ici.',
    },
    {
      id: 'dlg_10_02',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_10_02_a',
          textPl: 'Dziękuję. Przepraszam, proszę mi pomóc!',
          textFr: 'Merci. Excusez-moi, aidez-moi, s\'il vous plaît !',
          isCorrect: true,
        },
        {
          id: 'dlg_10_02_b',
          textPl: 'Dziękuję. Gdzie jest kasa samoobsługowa?',
          textFr: 'Merci. Où est la caisse automatique ?',
          isCorrect: false,
          whyWrongFr: 'Kasia vient de te le dire : elle est ici.',
        },
        {
          id: 'dlg_10_02_c',
          textPl: 'Dziękuję. Nie ma za co.',
          textFr: 'Merci. De rien.',
          isCorrect: false,
          whyWrongFr: '« Nie ma za co » répond à un merci ; c\'est toi qui remercies.',
        },
      ],
    },
    {
      id: 'dlg_10_03',
      speaker: 'kasia',
      textPl: 'Oczywiście! Czy potrzebuje pan torby?',
      textFr: 'Bien sûr ! Avez-vous besoin d\'un sac ?',
    },
    {
      id: 'dlg_10_04',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_10_04_a',
          textPl: 'Tak. Ile kosztuje torba?',
          textFr: 'Oui. Combien coûte le sac ?',
          isCorrect: true,
        },
        {
          id: 'dlg_10_04_b',
          textPl: 'Nie, dziękuję. Ile kosztuje torba?',
          textFr: 'Non, merci. Combien coûte le sac ?',
          isCorrect: false,
          whyWrongFr: '« Nie » (non) puis demander le prix : tu te contredis.',
        },
        {
          id: 'dlg_10_04_c',
          textPl: 'Tak. Gdzie jest torba?',
          textFr: 'Oui. Où est le sac ?',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu veux d\'abord savoir combien elle coûte.',
        },
      ],
    },
    {
      id: 'dlg_10_05',
      speaker: 'kasia',
      textPl: 'Torba kosztuje dwa złote.',
      textFr: 'Le sac coûte deux zlotys.',
    },
    {
      id: 'dlg_10_06',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_10_06_a',
          textPl: 'To jest bardzo tanie! Poproszę torbę.',
          textFr: 'C\'est très bon marché ! Je prends un sac.',
          isCorrect: true,
        },
        {
          id: 'dlg_10_06_b',
          textPl: 'To jest bardzo drogie! Poproszę torbę.',
          textFr: 'C\'est très cher ! Je prends un sac.',
          isCorrect: false,
          whyWrongFr: 'Deux zlotys, ce n\'est pas cher du tout.',
        },
        {
          id: 'dlg_10_06_c',
          textPl: 'To jest za darmo! Poproszę torbę.',
          textFr: 'C\'est gratuit ! Je prends un sac.',
          isCorrect: false,
          whyWrongFr: 'Ce n\'est pas gratuit : ça coûte deux zlotys.',
        },
      ],
    },
    {
      id: 'dlg_10_07',
      speaker: 'kasia',
      textPl: 'Dobrze. Karta czy gotówka?',
      textFr: 'D\'accord. Carte ou espèces ?',
    },
    {
      id: 'dlg_10_08',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_10_08_a',
          textPl: 'Płacę kartą, zbliżeniowo.',
          textFr: 'Je paie par carte, sans contact.',
          isCorrect: true,
        },
        {
          id: 'dlg_10_08_b',
          textPl: 'Płacę gotówką.',
          textFr: 'Je paie en espèces.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu paies par carte.',
        },
        {
          id: 'dlg_10_08_c',
          textPl: 'Płacę karta, zbliżeniowo.',
          textFr: 'Je paie carte, sans contact.',
          isCorrect: false,
          whyWrongFr: 'Après « płacić », « karta » devient « kartą ».',
        },
      ],
    },
    {
      id: 'dlg_10_09',
      speaker: 'kasia',
      textPl: 'Super! Paragon?',
      textFr: 'Super ! Un ticket ?',
    },
    {
      id: 'dlg_10_10',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_10_10_a',
          textPl: 'Tak, poproszę paragon. Dziękuję!',
          textFr: 'Oui, je voudrais le ticket. Merci !',
          isCorrect: true,
        },
        {
          id: 'dlg_10_10_b',
          textPl: 'Tak, poproszę bankomat. Dziękuję!',
          textFr: 'Oui, je voudrais le distributeur. Merci !',
          isCorrect: false,
          whyWrongFr: '« Bankomat » = distributeur de billets. Le ticket : « paragon ».',
        },
        {
          id: 'dlg_10_10_c',
          textPl: 'Nie ma za co!',
          textFr: 'De rien !',
          isCorrect: false,
          whyWrongFr: '« Nie ma za co » répond à un merci ; ici c\'est toi qui remercies.',
        },
      ],
    },
  ],
};

export const DIALOGUE_MODULE_11: ModuleDialogue = {
  id: 'dialogue_module_11',
  moduleId: 'module_11',
  titleFr: 'Un pantalon noir',
  contextFr: 'Boutique de vêtements à Cracovie. Ta fiche : tu cherches un pantalon noir, le premier est trop grand, et tu le prends s\'il te va bien. Kasia est la vendeuse.',
  lines: [
    {
      id: 'dlg_11_01',
      speaker: 'kasia',
      textPl: 'Dzień dobry! Czy mogę pomóc?',
      textFr: 'Bonjour ! Je peux vous aider ?',
    },
    {
      id: 'dlg_11_02',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_11_02_a',
          textPl: 'Dzień dobry! Szukam czarnych spodni.',
          textFr: 'Bonjour ! Je cherche un pantalon noir.',
          isCorrect: true,
        },
        {
          id: 'dlg_11_02_b',
          textPl: 'Dzień dobry! Szukam czarne spodnie.',
          textFr: 'Bonjour ! Je cherche un pantalon noir.',
          isCorrect: false,
          whyWrongFr: 'Après « Szukam », « czarne spodnie » devient « czarnych spodni ».',
        },
        {
          id: 'dlg_11_02_c',
          textPl: 'Dzień dobry! Biorę to.',
          textFr: 'Bonjour ! Je le prends.',
          isCorrect: false,
          whyWrongFr: 'Tu n\'as encore rien vu : « Biorę to » = je le prends.',
        },
      ],
    },
    {
      id: 'dlg_11_03',
      speaker: 'kasia',
      textPl: 'Mam czarne spodnie. Są ładne i bardzo wygodne!',
      textFr: 'J\'ai un pantalon noir. Il est joli et très confortable !',
    },
    {
      id: 'dlg_11_04',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_11_04_a',
          textPl: 'Czy mogę przymierzyć?',
          textFr: 'Puis-je l\'essayer ?',
          isCorrect: true,
        },
        {
          id: 'dlg_11_04_b',
          textPl: 'Biorę to, dziękuję!',
          textFr: 'Je le prends, merci !',
          isCorrect: false,
          whyWrongFr: 'Tu ne l\'as pas encore essayé : demande d\'abord « Czy mogę przymierzyć ? »',
        },
        {
          id: 'dlg_11_04_c',
          textPl: 'Czy jest w innym kolorze?',
          textFr: 'Est-il dans une autre couleur ?',
          isCorrect: false,
          whyWrongFr: 'Tu cherches du noir : la couleur est la bonne.',
        },
      ],
    },
    {
      id: 'dlg_11_05',
      speaker: 'kasia',
      textPl: 'Oczywiście! Przymierzalnia jest tutaj.',
      textFr: 'Bien sûr ! La cabine d\'essayage est ici.',
    },
    {
      id: 'dlg_11_06',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_11_06_a',
          textPl: 'Spodnie są za duże. Czy jest inny rozmiar?',
          textFr: 'Le pantalon est trop grand. Y a-t-il une autre taille ?',
          isCorrect: true,
        },
        {
          id: 'dlg_11_06_b',
          textPl: 'Spodnie są za małe. Czy jest inny rozmiar?',
          textFr: 'Le pantalon est trop petit. Y a-t-il une autre taille ?',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : il est trop grand, pas trop petit.',
        },
        {
          id: 'dlg_11_06_c',
          textPl: 'Spodnie są za duże. Biorę to!',
          textFr: 'Le pantalon est trop grand. Je le prends !',
          isCorrect: false,
          whyWrongFr: 'Trop grand, et tu le prends quand même ?',
        },
      ],
    },
    {
      id: 'dlg_11_07',
      speaker: 'kasia',
      textPl: 'Mam inny rozmiar. Proszę bardzo!',
      textFr: 'J\'ai une autre taille. Voilà !',
    },
    {
      id: 'dlg_11_08',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_11_08_a',
          textPl: 'Są dobre! Ile to kosztuje?',
          textFr: 'Il va bien ! Combien ça coûte ?',
          isCorrect: true,
        },
        {
          id: 'dlg_11_08_b',
          textPl: 'Są za małe! Ile to kosztuje?',
          textFr: 'Il est trop petit ! Combien ça coûte ?',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : cette taille te va bien.',
        },
        {
          id: 'dlg_11_08_c',
          textPl: 'Są brzydkie! Ile to kosztuje?',
          textFr: 'Il est moche ! Combien ça coûte ?',
          isCorrect: false,
          whyWrongFr: 'Il te va bien et te plaît : pas « brzydkie » (moche).',
        },
      ],
    },
    {
      id: 'dlg_11_09',
      speaker: 'kasia',
      textPl: 'Sto dwadzieścia złotych. Spodnie są na wyprzedaży: osiemdziesiąt złotych!',
      textFr: 'Cent vingt zlotys. Le pantalon est en solde : quatre-vingts zlotys !',
    },
    {
      id: 'dlg_11_10',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_11_10_a',
          textPl: 'Super! Biorę to.',
          textFr: 'Super ! Je le prends.',
          isCorrect: true,
        },
        {
          id: 'dlg_11_10_b',
          textPl: 'To jest bardzo drogie! Biorę to.',
          textFr: 'C\'est très cher ! Je le prends.',
          isCorrect: false,
          whyWrongFr: 'Avec les soldes, le prix a baissé : « drogie » contredit « Biorę to ».',
        },
        {
          id: 'dlg_11_10_c',
          textPl: 'Nie, dziękuję. Szukam czarnych spodni.',
          textFr: 'Non, merci. Je cherche un pantalon noir.',
          isCorrect: false,
          whyWrongFr: 'Tu viens de les trouver !',
        },
      ],
    },
  ],
};

export const DIALOGUE_MODULE_12: ModuleDialogue = {
  id: 'dialogue_module_12',
  moduleId: 'module_12',
  titleFr: 'Un déjeuner demain',
  contextFr: 'Kasia t\'invite à déjeuner chez elle demain. Ta fiche : demain matin tu as ton cours de polonais, tu n\'es libre qu\'à partir de 14 h, et tu adores les pierogi.',
  lines: [
    {
      id: 'dlg_12_01',
      speaker: 'kasia',
      textPl: 'Cześć, Julien! Jak się masz?',
      textFr: 'Salut, Julien ! Comment vas-tu ?',
    },
    {
      id: 'dlg_12_02',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_12_02_a',
          textPl: 'Dobrze, dziękuję. A ty?',
          textFr: 'Bien, merci. Et toi ?',
          isCorrect: true,
        },
        {
          id: 'dlg_12_02_b',
          textPl: 'Przepraszam. A ty?',
          textFr: 'Pardon. Et toi ?',
          isCorrect: false,
          whyWrongFr: 'Rien à te faire pardonner : Kasia prend de tes nouvelles.',
        },
        {
          id: 'dlg_12_02_c',
          textPl: 'Nie ma za co. A ty?',
          textFr: 'De rien. Et toi ?',
          isCorrect: false,
          whyWrongFr: '« Nie ma za co » répond à un merci.',
        },
      ],
    },
    {
      id: 'dlg_12_03',
      speaker: 'kasia',
      textPl: 'Nieźle, dziękuję! Jutro obiad?',
      textFr: 'Pas mal, merci ! Déjeuner demain ?',
    },
    {
      id: 'dlg_12_04',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_12_04_a',
          textPl: 'Zgoda! Jutro po południu?',
          textFr: 'D\'accord ! Demain après-midi ?',
          isCorrect: true,
        },
        {
          id: 'dlg_12_04_b',
          textPl: 'Zgoda! Jutro rano?',
          textFr: 'D\'accord ! Demain matin ?',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : le matin, tu as ton cours de polonais.',
        },
        {
          id: 'dlg_12_04_c',
          textPl: 'Zgoda! Wczoraj po południu?',
          textFr: 'D\'accord ! Hier après-midi ?',
          isCorrect: false,
          whyWrongFr: '« Wczoraj » = hier : on parle de demain.',
        },
      ],
    },
    {
      id: 'dlg_12_05',
      speaker: 'kasia',
      textPl: 'Po południu? Dobrze! Wpół do drugiej?',
      textFr: 'L\'après-midi ? D\'accord ! À une heure et demie ?',
    },
    {
      id: 'dlg_12_06',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_12_06_a',
          textPl: 'Przepraszam, nie mogę. Druga?',
          textFr: 'Pardon, je ne peux pas. Deux heures ?',
          isCorrect: true,
        },
        {
          id: 'dlg_12_06_b',
          textPl: 'Super! Zgoda, wpół do drugiej!',
          textFr: 'Super ! D\'accord, une heure et demie !',
          isCorrect: false,
          whyWrongFr: '« Wpół do drugiej » = 13 h 30 (la moitié avant la deuxième heure). Tu n\'es pas libre avant 14 h.',
        },
        {
          id: 'dlg_12_06_c',
          textPl: 'Przepraszam, nie mogę. Pierwsza?',
          textFr: 'Pardon, je ne peux pas. Une heure ?',
          isCorrect: false,
          whyWrongFr: '« Pierwsza » = une heure : encore plus tôt !',
        },
      ],
    },
    {
      id: 'dlg_12_07',
      speaker: 'kasia',
      textPl: 'Druga? Dobrze! Mam zupę i pierogi.',
      textFr: 'Deux heures ? D\'accord ! J\'ai de la soupe et des pierogi.',
    },
    {
      id: 'dlg_12_08',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_12_08_a',
          textPl: 'Super! Uwielbiam pierogi!',
          textFr: 'Super ! J\'adore les pierogi !',
          isCorrect: true,
        },
        {
          id: 'dlg_12_08_b',
          textPl: 'Super! Mam pierogi!',
          textFr: 'Super ! J\'ai des pierogi !',
          isCorrect: false,
          whyWrongFr: '« Mam » = j\'ai. C\'est Kasia qui a les pierogi. Toi, tu les adores : « Uwielbiam ».',
        },
        {
          id: 'dlg_12_08_c',
          textPl: 'Przepraszam, nie mogę.',
          textFr: 'Pardon, je ne peux pas.',
          isCorrect: false,
          whyWrongFr: 'Tu viens d\'accepter le déjeuner, et tu adores les pierogi !',
        },
      ],
    },
    {
      id: 'dlg_12_09',
      speaker: 'kasia',
      textPl: 'Super! Jutro, druga. Do zobaczenia!',
      textFr: 'Super ! Demain, à deux heures. À bientôt !',
    },
    {
      id: 'dlg_12_10',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_12_10_a',
          textPl: 'Do zobaczenia jutro, Kasiu!',
          textFr: 'À demain, Kasia !',
          isCorrect: true,
        },
        {
          id: 'dlg_12_10_b',
          textPl: 'Do zobaczenia wczoraj, Kasiu!',
          textFr: 'À hier, Kasia !',
          isCorrect: false,
          whyWrongFr: '« Wczoraj » = hier.',
        },
        {
          id: 'dlg_12_10_c',
          textPl: 'Dobry wieczór, Kasiu!',
          textFr: 'Bonsoir, Kasia !',
          isCorrect: false,
          whyWrongFr: 'Tu pars : « Do zobaczenia ». « Dobry wieczór » = bonsoir.',
        },
      ],
    },
  ],
};

export const DIALOGUE_MODULE_13: ModuleDialogue = {
  id: 'dialogue_module_13',
  moduleId: 'module_13',
  titleFr: 'Une table pour vendredi',
  contextFr: 'Tu passes devant un restaurant de Cracovie et tu veux y dîner avec une amie vendredi soir, vers 19 h. Si ce n\'est pas possible, samedi à 19 h te convient aussi. Kasia travaille à l\'accueil du restaurant.',
  lines: [
    {
      id: 'dlg_13_01',
      speaker: 'kasia',
      textPl: 'Dzień dobry!',
      textFr: 'Bonjour !',
    },
    {
      id: 'dlg_13_02',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_13_02_a',
          textPl: 'Dzień dobry! Czy jest stolik w piątek wieczorem?',
          textFr: 'Bonjour ! Y a-t-il une table vendredi soir ?',
          isCorrect: true,
        },
        {
          id: 'dlg_13_02_b',
          textPl: 'Dzień dobry! Czy jest stolik w piątek rano?',
          textFr: 'Bonjour ! Y a-t-il une table vendredi matin ?',
          isCorrect: false,
          whyWrongFr: 'Tu veux dîner : le soir (« wieczorem »), pas le matin.',
        },
        {
          id: 'dlg_13_02_c',
          textPl: 'Dzień dobry! Czy jest stolik wczoraj wieczorem?',
          textFr: 'Bonjour ! Y a-t-il une table hier soir ?',
          isCorrect: false,
          whyWrongFr: '« Wczoraj » = hier : tu veux réserver pour vendredi.',
        },
      ],
    },
    {
      id: 'dlg_13_03',
      speaker: 'kasia',
      textPl: 'Przepraszam, w piątek nie ma. W sobotę wieczorem jest stolik.',
      textFr: 'Désolée, vendredi il n\'y en a pas. Samedi soir, il y a une table.',
    },
    {
      id: 'dlg_13_04',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_13_04_a',
          textPl: 'Zgoda! Sobota, siódma.',
          textFr: 'D\'accord ! Samedi, sept heures.',
          isCorrect: true,
        },
        {
          id: 'dlg_13_04_b',
          textPl: 'Zgoda! Sobota, ósma.',
          textFr: 'D\'accord ! Samedi, huit heures.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu dînes à 19 h, soit « siódma ».',
        },
        {
          id: 'dlg_13_04_c',
          textPl: 'Zgoda! Niedziela, siódma.',
          textFr: 'D\'accord ! Dimanche, sept heures.',
          isCorrect: false,
          whyWrongFr: 'Kasia propose samedi, pas dimanche.',
        },
      ],
    },
    {
      id: 'dlg_13_05',
      speaker: 'kasia',
      textPl: 'Sobota, siódma. Jesteście dwoje?',
      textFr: 'Samedi, sept heures. Vous êtes deux ?',
    },
    {
      id: 'dlg_13_06',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_13_06_a',
          textPl: 'Tak, jesteśmy dwoje.',
          textFr: 'Oui, nous sommes deux.',
          isCorrect: true,
        },
        {
          id: 'dlg_13_06_b',
          textPl: 'Tak, jestem dwoje.',
          textFr: 'Oui, je suis deux.',
          isCorrect: false,
          whyWrongFr: '« Jestem » = je suis (toi seul). Pour « nous » : « jesteśmy ».',
        },
        {
          id: 'dlg_13_06_c',
          textPl: 'Tak, jesteś dwoje.',
          textFr: 'Oui, tu es deux.',
          isCorrect: false,
          whyWrongFr: '« Jesteś » = tu es. Pour « nous sommes » : « jesteśmy ».',
        },
      ],
    },
    {
      id: 'dlg_13_07',
      speaker: 'kasia',
      textPl: 'Dobrze. Jak masz na imię?',
      textFr: 'D\'accord. Comment t\'appelles-tu ?',
    },
    {
      id: 'dlg_13_08',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_13_08_a',
          textPl: 'Mam na imię Julien.',
          textFr: 'Je m\'appelle Julien.',
          isCorrect: true,
        },
        {
          id: 'dlg_13_08_b',
          textPl: 'Jestem Francuzem.',
          textFr: 'Je suis Français.',
          isCorrect: false,
          whyWrongFr: 'Kasia demande ton prénom, pas ta nationalité.',
        },
        {
          id: 'dlg_13_08_c',
          textPl: 'Mieszkam w Paryżu.',
          textFr: 'J\'habite à Paris.',
          isCorrect: false,
          whyWrongFr: 'Kasia demande ton prénom, pas où tu habites.',
        },
      ],
    },
    {
      id: 'dlg_13_09',
      speaker: 'kasia',
      textPl: 'Super! Sobota, siódma, Julien. Do zobaczenia w sobotę!',
      textFr: 'Super ! Samedi, sept heures, Julien. À samedi !',
    },
    {
      id: 'dlg_13_10',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_13_10_a',
          textPl: 'Do zobaczenia w sobotę! Dziękuję!',
          textFr: 'À samedi ! Merci !',
          isCorrect: true,
        },
        {
          id: 'dlg_13_10_b',
          textPl: 'Do zobaczenia w piątek! Dziękuję!',
          textFr: 'À vendredi ! Merci !',
          isCorrect: false,
          whyWrongFr: 'Vendredi, il n\'y avait plus de table.',
        },
        {
          id: 'dlg_13_10_c',
          textPl: 'Do zobaczenia w marcu! Dziękuję!',
          textFr: 'À mars ! Merci !',
          isCorrect: false,
          whyWrongFr: '« Marzec » = mars (un mois) : tu viens samedi.',
        },
      ],
    },
  ],
};

export const DIALOGUE_MODULE_14: ModuleDialogue = {
  id: 'dialogue_module_14',
  moduleId: 'module_14',
  titleFr: 'Un billet pour Varsovie',
  contextFr: 'Gare de Cracovie, 7 h 15. Ta fiche : tu veux prendre le train de 7 h 30 pour Varsovie, sans correspondance, avec un billet aller-retour, et tu paies par carte. Kasia est au guichet.',
  lines: [
    {
      id: 'dlg_14_01',
      speaker: 'kasia',
      textPl: 'Dzień dobry!',
      textFr: 'Bonjour !',
    },
    {
      id: 'dlg_14_02',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_14_02_a',
          textPl: 'Dzień dobry! Poproszę bilet powrotny do Warszawy.',
          textFr: 'Bonjour ! Je voudrais un billet aller-retour pour Varsovie.',
          isCorrect: true,
        },
        {
          id: 'dlg_14_02_b',
          textPl: 'Dzień dobry! Poproszę bilet w jedną stronę do Warszawy.',
          textFr: 'Bonjour ! Je voudrais un billet aller simple pour Varsovie.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu rentres ce soir : « bilet powrotny ».',
        },
        {
          id: 'dlg_14_02_c',
          textPl: 'Dzień dobry! Gdzie jest peron?',
          textFr: 'Bonjour ! Où est le quai ?',
          isCorrect: false,
          whyWrongFr: 'Tu es au guichet : d\'abord le billet.',
        },
      ],
    },
    {
      id: 'dlg_14_03',
      speaker: 'kasia',
      textPl: 'Dzisiaj? Jest pociąg wpół do ósmej. Jest bez przesiadki.',
      textFr: 'Aujourd\'hui ? Il y a un train à sept heures et demie. Il est sans correspondance.',
    },
    {
      id: 'dlg_14_04',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_14_04_a',
          textPl: 'Tak, dzisiaj! Poproszę pociąg wpół do ósmej.',
          textFr: 'Oui, aujourd\'hui ! Je prends le train de sept heures et demie.',
          isCorrect: true,
        },
        {
          id: 'dlg_14_04_b',
          textPl: 'Tak, jutro! Poproszę pociąg wpół do ósmej.',
          textFr: 'Oui, demain ! Je prends le train de sept heures et demie.',
          isCorrect: false,
          whyWrongFr: 'Tu pars aujourd\'hui : « dzisiaj ».',
        },
        {
          id: 'dlg_14_04_c',
          textPl: 'Tak, dzisiaj! Poproszę pociąg wpół do dziewiątej.',
          textFr: 'Oui, aujourd\'hui ! Je prends le train de huit heures et demie.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : 7 h 30 = « wpół do ósmej ».',
        },
      ],
    },
    {
      id: 'dlg_14_05',
      speaker: 'kasia',
      textPl: 'Sto czterdzieści złotych. Karta czy gotówka?',
      textFr: 'Cent quarante zlotys. Carte ou espèces ?',
    },
    {
      id: 'dlg_14_06',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_14_06_a',
          textPl: 'Płacę kartą.',
          textFr: 'Je paie par carte.',
          isCorrect: true,
        },
        {
          id: 'dlg_14_06_b',
          textPl: 'Płacę gotówką.',
          textFr: 'Je paie en espèces.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu paies par carte.',
        },
        {
          id: 'dlg_14_06_c',
          textPl: 'Płacę karta.',
          textFr: 'Je paie carte.',
          isCorrect: false,
          whyWrongFr: 'Après « płacić », « karta » devient « kartą ».',
        },
      ],
    },
    {
      id: 'dlg_14_07',
      speaker: 'kasia',
      textPl: 'Proszę bardzo! Peron numer trzy. Pociąg jest opóźniony.',
      textFr: 'Voilà ! Quai numéro trois. Le train est en retard.',
    },
    {
      id: 'dlg_14_08',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_14_08_a',
          textPl: 'Naprawdę? Szkoda! Kiedy jest pociąg?',
          textFr: 'Vraiment ? Dommage ! Quand est le train ?',
          isCorrect: true,
        },
        {
          id: 'dlg_14_08_b',
          textPl: 'Naprawdę? Super! Kiedy jest pociąg?',
          textFr: 'Vraiment ? Super ! Quand est le train ?',
          isCorrect: false,
          whyWrongFr: '« Super » = génial : un retard n\'est pas une bonne nouvelle.',
        },
        {
          id: 'dlg_14_08_c',
          textPl: 'Naprawdę? Szkoda! Gdzie jest pociąg?',
          textFr: 'Vraiment ? Dommage ! Où est le train ?',
          isCorrect: false,
          whyWrongFr: '« Gdzie » = où. Tu veux savoir quand il part : « Kiedy ».',
        },
      ],
    },
    {
      id: 'dlg_14_09',
      speaker: 'kasia',
      textPl: 'Za kwadrans. Peron numer trzy.',
      textFr: 'Dans un quart d\'heure. Quai numéro trois.',
    },
    {
      id: 'dlg_14_10',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_14_10_a',
          textPl: 'Dobrze, dziękuję. Do widzenia!',
          textFr: 'D\'accord, merci. Au revoir !',
          isCorrect: true,
        },
        {
          id: 'dlg_14_10_b',
          textPl: 'Nie ma za co. Do widzenia!',
          textFr: 'De rien. Au revoir !',
          isCorrect: false,
          whyWrongFr: '« Nie ma za co » répond à un merci ; c\'est toi qui remercies.',
        },
        {
          id: 'dlg_14_10_c',
          textPl: 'Dobrze, dziękuję. Peron numer cztery!',
          textFr: 'D\'accord, merci. Quai numéro quatre !',
          isCorrect: false,
          whyWrongFr: 'Kasia a dit « trzy » (3), pas « cztery » (4).',
        },
      ],
    },
  ],
};

export const DIALOGUE_MODULE_15: ModuleDialogue = {
  id: 'dialogue_module_15',
  moduleId: 'module_15',
  titleFr: 'À la réception',
  contextFr: 'Tu arrives à un hôtel de Cracovie, fatigué par un long voyage. Il est 22 h. Ta fiche : tu as réservé une chambre double pour deux nuits au nom de Julien Dupont, ta valise est lourde et ta chambre est au deuxième étage. Kasia est à la réception.',
  lines: [
    {
      id: 'dlg_15_01',
      speaker: 'kasia',
      textPl: 'Dzień dobry! Czy mogę pomóc?',
      textFr: 'Bonjour ! Je peux vous aider ?',
    },
    {
      id: 'dlg_15_02',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_15_02_a',
          textPl: 'Dzień dobry! Mam rezerwację.',
          textFr: 'Bonjour ! J\'ai une réservation.',
          isCorrect: true,
        },
        {
          id: 'dlg_15_02_b',
          textPl: 'Dzień dobry! Czy jest wolny pokój?',
          textFr: 'Bonjour ! Y a-t-il une chambre libre ?',
          isCorrect: false,
          whyWrongFr: 'Tu as déjà réservé : « Mam rezerwację ».',
        },
        {
          id: 'dlg_15_02_c',
          textPl: 'Dzień dobry! Poproszę klucz.',
          textFr: 'Bonjour ! La clé, s\'il vous plaît.',
          isCorrect: false,
          whyWrongFr: 'Tu n\'as pas encore donné ton nom : la clé vient après.',
        },
      ],
    },
    {
      id: 'dlg_15_03',
      speaker: 'kasia',
      textPl: 'Dobrze. Jak się pan nazywa?',
      textFr: 'Très bien. Comment vous appelez-vous ?',
    },
    {
      id: 'dlg_15_04',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_15_04_a',
          textPl: 'Nazywam się Julien Dupont.',
          textFr: 'Je m\'appelle Julien Dupont.',
          isCorrect: true,
        },
        {
          id: 'dlg_15_04_b',
          textPl: 'Mam na imię Dupont.',
          textFr: 'Je m\'appelle Dupont.',
          isCorrect: false,
          whyWrongFr: '« Mam na imię » = mon prénom. Dupont est ton nom de famille : « Nazywam się ».',
        },
        {
          id: 'dlg_15_04_c',
          textPl: 'Jestem z Francji.',
          textFr: 'Je viens de France.',
          isCorrect: false,
          whyWrongFr: 'Kasia demande ton nom, pas ton pays.',
        },
      ],
    },
    {
      id: 'dlg_15_05',
      speaker: 'kasia',
      textPl: 'Julien Dupont… Jest rezerwacja na dwie noce. Pokój dwuosobowy, tak?',
      textFr: 'Julien Dupont… Il y a une réservation pour deux nuits. Chambre double, c\'est bien ça ?',
    },
    {
      id: 'dlg_15_06',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_15_06_a',
          textPl: 'Tak, pokój dwuosobowy na dwie noce.',
          textFr: 'Oui, une chambre double pour deux nuits.',
          isCorrect: true,
        },
        {
          id: 'dlg_15_06_b',
          textPl: 'Tak, pokój dwuosobowy na trzy noce.',
          textFr: 'Oui, une chambre double pour trois nuits.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : deux nuits, pas trois.',
        },
        {
          id: 'dlg_15_06_c',
          textPl: 'Tak, pokój dwuosobowy na dwa noce.',
          textFr: 'Oui, une chambre double pour deux nuits.',
          isCorrect: false,
          whyWrongFr: '« Noc » est féminin : « dwie noce ».',
        },
      ],
    },
    {
      id: 'dlg_15_07',
      speaker: 'kasia',
      textPl: 'Dobrze! Pokój numer osiem, drugie piętro. Proszę, klucz.',
      textFr: 'Parfait ! Chambre numéro huit, deuxième étage. Voici la clé.',
    },
    {
      id: 'dlg_15_08',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_15_08_a',
          textPl: 'Dziękuję! Czy jest tutaj winda?',
          textFr: 'Merci ! Y a-t-il un ascenseur ici ?',
          isCorrect: true,
        },
        {
          id: 'dlg_15_08_b',
          textPl: 'Dziękuję! Gdzie jest kuchnia?',
          textFr: 'Merci ! Où est la cuisine ?',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : valise lourde, deuxième étage. Demande plutôt l\'ascenseur.',
        },
        {
          id: 'dlg_15_08_c',
          textPl: 'Dziękuję! Gdzie jest balkon?',
          textFr: 'Merci ! Où est le balcon ?',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : valise lourde, deuxième étage. Demande plutôt l\'ascenseur.',
        },
      ],
    },
    {
      id: 'dlg_15_09',
      speaker: 'kasia',
      textPl: 'Tak, winda jest tam. Dobranoc!',
      textFr: 'Oui, l\'ascenseur est là-bas. Bonne nuit !',
    },
    {
      id: 'dlg_15_10',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_15_10_a',
          textPl: 'Dziękuję bardzo! Dobranoc!',
          textFr: 'Merci beaucoup ! Bonne nuit !',
          isCorrect: true,
        },
        {
          id: 'dlg_15_10_b',
          textPl: 'Dzień dobry!',
          textFr: 'Bonjour !',
          isCorrect: false,
          whyWrongFr: '« Dzień dobry » = bonjour : il est 22 h.',
        },
        {
          id: 'dlg_15_10_c',
          textPl: 'Dziękuję bardzo! Do widzenia!',
          textFr: 'Merci beaucoup ! Au revoir !',
          isCorrect: false,
          whyWrongFr: 'Tu ne pars pas : tu loges ici deux nuits. Le soir : « Dobranoc ».',
        },
      ],
    },
  ],
};

export const DIALOGUE_MODULE_16: ModuleDialogue = {
  id: 'dialogue_module_16',
  moduleId: 'module_16',
  titleFr: 'Faire connaissance',
  contextFr: 'Soirée chez des amis à Cracovie. Tu rencontres Ewa, une amie de Kasia. Ta fiche : tu travailles dans un bureau à Paris, tu vas au cinéma presque tous les week-ends, et tu te lèves à 6 h tous les jours, car ton bureau est loin.',
  partnerNameFr: 'Ewa',
  lines: [
    {
      id: 'dlg_16_01',
      speaker: 'kasia',
      textPl: 'Cześć! Jestem Ewa. Znam Kasię. A ty? Czym się zajmujesz?',
      textFr: 'Salut ! Je suis Ewa. Je connais Kasia. Et toi ? Que fais-tu dans la vie ?',
    },
    {
      id: 'dlg_16_02',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_16_02_a',
          textPl: 'Cześć, Ewa! Jestem Julien. Pracuję w biurze.',
          textFr: 'Salut, Ewa ! Je suis Julien. Je travaille dans un bureau.',
          isCorrect: true,
        },
        {
          id: 'dlg_16_02_b',
          textPl: 'Cześć, Ewa! Jestem Julien. Jestem studentem.',
          textFr: 'Salut, Ewa ! Je suis Julien. Je suis étudiant.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu travailles dans un bureau.',
        },
        {
          id: 'dlg_16_02_c',
          textPl: 'Cześć, Ewa! Jestem Julien. Idę do pracy.',
          textFr: 'Salut, Ewa ! Je suis Julien. Je vais au travail.',
          isCorrect: false,
          whyWrongFr: '« Idę do pracy » = je vais au travail. Tu es à une soirée !',
        },
      ],
    },
    {
      id: 'dlg_16_03',
      speaker: 'kasia',
      textPl: 'W biurze? Super! A co robisz wieczorem?',
      textFr: 'Dans un bureau ? Super ! Et que fais-tu le soir ?',
    },
    {
      id: 'dlg_16_04',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_16_04_a',
          textPl: 'Często idę do kina. Lubię filmy.',
          textFr: 'Je vais souvent au cinéma. J\'aime les films.',
          isCorrect: true,
        },
        {
          id: 'dlg_16_04_b',
          textPl: 'Często idę do kina. Lubię film.',
          textFr: 'Je vais souvent au cinéma. J\'aime le film.',
          isCorrect: false,
          whyWrongFr: 'Un goût en général : le pluriel « filmy ».',
        },
        {
          id: 'dlg_16_04_c',
          textPl: 'Nigdy nie idę do kina. Lubię filmy.',
          textFr: 'Je ne vais jamais au cinéma. J\'aime les films.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu y vas souvent. « Nigdy » = jamais.',
        },
      ],
    },
    {
      id: 'dlg_16_05',
      speaker: 'kasia',
      textPl: 'Kino? Naprawdę? Ja idę do kina rzadko.',
      textFr: 'Le cinéma ? Vraiment ? Moi, j\'y vais rarement.',
    },
    {
      id: 'dlg_16_06',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_16_06_a',
          textPl: 'A ja często! Idę do kina w weekend.',
          textFr: 'Moi, souvent ! J\'y vais le week-end.',
          isCorrect: true,
        },
        {
          id: 'dlg_16_06_b',
          textPl: 'A ja rzadko! Idę do kina w weekend.',
          textFr: 'Moi, rarement ! J\'y vais le week-end.',
          isCorrect: false,
          whyWrongFr: 'Tu viens de dire « często » : tu te contredis.',
        },
        {
          id: 'dlg_16_06_c',
          textPl: 'A ja często! Idę do kina codziennie.',
          textFr: 'Moi, souvent ! J\'y vais tous les jours.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : seulement le week-end. « Codziennie » = tous les jours.',
        },
      ],
    },
    {
      id: 'dlg_16_07',
      speaker: 'kasia',
      textPl: 'W weekend? Ja w weekend zawsze śpię!',
      textFr: 'Le week-end ? Moi, le week-end, je dors toujours !',
    },
    {
      id: 'dlg_16_08',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_16_08_a',
          textPl: 'Naprawdę? Ja zawsze wstaję o szóstej!',
          textFr: 'Vraiment ? Moi, je me lève toujours à six heures !',
          isCorrect: true,
        },
        {
          id: 'dlg_16_08_b',
          textPl: 'Naprawdę? Ja nigdy nie wstaję o szóstej!',
          textFr: 'Vraiment ? Moi, je ne me lève jamais à six heures !',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu te lèves à 6 h tous les jours. « Nigdy » = jamais.',
        },
        {
          id: 'dlg_16_08_c',
          textPl: 'Naprawdę? Ja zawsze śpię o szóstej!',
          textFr: 'Vraiment ? Moi, je dors toujours à six heures !',
          isCorrect: false,
          whyWrongFr: '« Spać » = dormir. Toi, tu te lèves : « wstawać ».',
        },
      ],
    },
    {
      id: 'dlg_16_09',
      speaker: 'kasia',
      textPl: 'O szóstej?! Ja nigdy nie wstaję o szóstej!',
      textFr: 'À six heures ?! Moi, je ne me lève jamais à six heures !',
    },
    {
      id: 'dlg_16_10',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_16_10_a',
          textPl: 'Muszę! Praca jest daleko.',
          textFr: 'Je dois ! Le travail est loin.',
          isCorrect: true,
        },
        {
          id: 'dlg_16_10_b',
          textPl: 'Nie mogę! Praca jest daleko.',
          textFr: 'Je ne peux pas ! Le travail est loin.',
          isCorrect: false,
          whyWrongFr: '« Nie mogę » = je ne peux pas. Ici, c\'est une obligation : « Muszę ».',
        },
        {
          id: 'dlg_16_10_c',
          textPl: 'Chcę! Praca jest daleko.',
          textFr: 'Je veux ! Le travail est loin.',
          isCorrect: false,
          whyWrongFr: '« Chcę » = je veux. Tu n\'as pas le choix : le bureau est loin.',
        },
      ],
    },
  ],
};

export const DIALOGUE_MODULE_17: ModuleDialogue = {
  id: 'dialogue_module_17',
  moduleId: 'module_17',
  titleFr: 'Au guichet de la banque',
  contextFr: 'Banque à Cracovie. Ta fiche : tu as un compte dans cette banque et tu veux retirer 500 zlotys au guichet, car tu as oublié ta carte bancaire. Mais tu as ta carte d\'identité. Kasia est la guichetière.',
  lines: [
    {
      id: 'dlg_17_01',
      speaker: 'kasia',
      textPl: 'Dzień dobry!',
      textFr: 'Bonjour !',
    },
    {
      id: 'dlg_17_02',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_17_02_a',
          textPl: 'Dzień dobry! Chcę wypłacić pieniądze.',
          textFr: 'Bonjour ! Je veux retirer de l\'argent.',
          isCorrect: true,
        },
        {
          id: 'dlg_17_02_b',
          textPl: 'Dzień dobry! Robię przelew.',
          textFr: 'Bonjour ! Je fais un virement.',
          isCorrect: false,
          whyWrongFr: '« Przelew » = virement. Tu veux retirer de l\'argent : « wypłacić ».',
        },
        {
          id: 'dlg_17_02_c',
          textPl: 'Dzień dobry! Gdzie jest bankomat?',
          textFr: 'Bonjour ! Où est le distributeur ?',
          isCorrect: false,
          whyWrongFr: 'Tu as oublié ta carte : le distributeur ne t\'aidera pas.',
        },
      ],
    },
    {
      id: 'dlg_17_03',
      speaker: 'kasia',
      textPl: 'Czy ma pan konto w banku?',
      textFr: 'Avez-vous un compte dans cette banque ?',
    },
    {
      id: 'dlg_17_04',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_17_04_a',
          textPl: 'Tak, mam konto w banku.',
          textFr: 'Oui, j\'ai un compte dans cette banque.',
          isCorrect: true,
        },
        {
          id: 'dlg_17_04_b',
          textPl: 'Tak, mam konto w bank.',
          textFr: 'Oui, j\'ai un compte dans banque.',
          isCorrect: false,
          whyWrongFr: 'Après « w », « bank » devient « banku ».',
        },
        {
          id: 'dlg_17_04_c',
          textPl: 'Tak, mam kartę.',
          textFr: 'Oui, j\'ai une carte.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu as oublié ta carte bancaire.',
        },
      ],
    },
    {
      id: 'dlg_17_05',
      speaker: 'kasia',
      textPl: 'Dobrze. Ile pan chce wypłacić?',
      textFr: 'Très bien. Combien voulez-vous retirer ?',
    },
    {
      id: 'dlg_17_06',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_17_06_a',
          textPl: 'Pięćset złotych, proszę.',
          textFr: 'Cinq cents zlotys, s\'il vous plaît.',
          isCorrect: true,
        },
        {
          id: 'dlg_17_06_b',
          textPl: 'Dwieście złotych, proszę.',
          textFr: 'Deux cents zlotys, s\'il vous plaît.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : 500 zlotys (« pięćset »), pas 200.',
        },
        {
          id: 'dlg_17_06_c',
          textPl: 'Pięćdziesiąt złotych, proszę.',
          textFr: 'Cinquante zlotys, s\'il vous plaît.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : 500 zlotys (« pięćset »), pas 50.',
        },
      ],
    },
    {
      id: 'dlg_17_07',
      speaker: 'kasia',
      textPl: 'Poproszę dowód osobisty.',
      textFr: 'Votre carte d\'identité, s\'il vous plaît.',
    },
    {
      id: 'dlg_17_08',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_17_08_a',
          textPl: 'Proszę bardzo.',
          textFr: 'Voilà.',
          isCorrect: true,
        },
        {
          id: 'dlg_17_08_b',
          textPl: 'Dziękuję bardzo.',
          textFr: 'Merci beaucoup.',
          isCorrect: false,
          whyWrongFr: 'Tu lui tends ton document : « Proszę bardzo ». Tu la remercieras ensuite.',
        },
        {
          id: 'dlg_17_08_c',
          textPl: 'Nie ma za co.',
          textFr: 'De rien.',
          isCorrect: false,
          whyWrongFr: '« Nie ma za co » répond à un merci, et personne ne t\'a remercié.',
        },
      ],
    },
    {
      id: 'dlg_17_09',
      speaker: 'kasia',
      textPl: 'Dziękuję. Proszę podpisać formularz.',
      textFr: 'Merci. Signez le formulaire, s\'il vous plaît.',
    },
    {
      id: 'dlg_17_10',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_17_10_a',
          textPl: 'Gdzie mam podpisać?',
          textFr: 'Où dois-je signer ?',
          isCorrect: true,
        },
        {
          id: 'dlg_17_10_b',
          textPl: 'Gdzie jest formularz?',
          textFr: 'Où est le formulaire ?',
          isCorrect: false,
          whyWrongFr: 'Kasia vient de te le donner.',
        },
        {
          id: 'dlg_17_10_c',
          textPl: 'Gdzie mam zadzwonić?',
          textFr: 'Où dois-je appeler ?',
          isCorrect: false,
          whyWrongFr: '« Zadzwonić » = appeler. Pour signer : « podpisać ».',
        },
      ],
    },
    {
      id: 'dlg_17_11',
      speaker: 'kasia',
      textPl: 'Tutaj, proszę. Pięćset złotych. Proszę bardzo!',
      textFr: 'Ici, s\'il vous plaît. Cinq cents zlotys. Voilà !',
    },
    {
      id: 'dlg_17_12',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_17_12_a',
          textPl: 'Dziękuję bardzo! Do widzenia!',
          textFr: 'Merci beaucoup ! Au revoir !',
          isCorrect: true,
        },
        {
          id: 'dlg_17_12_b',
          textPl: 'Nie ma za co! Do widzenia!',
          textFr: 'De rien ! Au revoir !',
          isCorrect: false,
          whyWrongFr: '« Nie ma za co » répond à un merci. C\'est toi qui remercies.',
        },
        {
          id: 'dlg_17_12_c',
          textPl: 'Przepraszam! Do widzenia!',
          textFr: 'Pardon ! Au revoir !',
          isCorrect: false,
          whyWrongFr: 'Tu n\'as rien à te faire pardonner : on remercie.',
        },
      ],
    },
  ],
};

export const DIALOGUE_MODULE_18: ModuleDialogue = {
  id: 'dialogue_module_18',
  moduleId: 'module_18',
  titleFr: 'Un sirop sans miel',
  contextFr: 'Cabinet médical à Cracovie. Kasia est la doctoresse. Ta fiche : tu as mal à la gorge, tu tousses et tu as de la fièvre ; tu es allergique au miel ; tu as une assurance ; tu travailles dans un bureau et il te faut un arrêt maladie d\'une semaine.',
  lines: [
    {
      id: 'dlg_18_01',
      speaker: 'kasia',
      textPl: 'Dzień dobry! Proszę usiąść. Gdzie pana boli?',
      textFr: 'Bonjour ! Asseyez-vous. Où avez-vous mal ?',
    },
    {
      id: 'dlg_18_02',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_18_02_a',
          textPl: 'Boli mnie gardło i mam kaszel.',
          textFr: 'J\'ai mal à la gorge et je tousse.',
          isCorrect: true,
        },
        {
          id: 'dlg_18_02_b',
          textPl: 'Boli mnie głowa i mam kaszel.',
          textFr: 'J\'ai mal à la tête et je tousse.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu as mal à la gorge, pas à la tête.',
        },
        {
          id: 'dlg_18_02_c',
          textPl: 'Boli mnie gardło i mam katar.',
          textFr: 'J\'ai mal à la gorge et le nez qui coule.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu tousses (« kaszel »), tu n\'as pas le nez qui coule (« katar »).',
        },
      ],
    },
    {
      id: 'dlg_18_03',
      speaker: 'kasia',
      textPl: 'Rozumiem. Czy ma pan gorączkę?',
      textFr: 'Je comprends. Avez-vous de la fièvre ?',
    },
    {
      id: 'dlg_18_04',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_18_04_a',
          textPl: 'Tak, mam gorączkę.',
          textFr: 'Oui, j\'ai de la fièvre.',
          isCorrect: true,
        },
        {
          id: 'dlg_18_04_b',
          textPl: 'Nie, jestem zdrowy.',
          textFr: 'Non, je suis en bonne santé.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu as de la fièvre, tu n\'es pas en bonne santé.',
        },
        {
          id: 'dlg_18_04_c',
          textPl: 'Tak, mam gorączka.',
          textFr: 'Oui, j\'ai fièvre.',
          isCorrect: false,
          whyWrongFr: 'Après « mam », « gorączka » devient « gorączkę ».',
        },
      ],
    },
    {
      id: 'dlg_18_05',
      speaker: 'kasia',
      textPl: 'Dobrze. Syrop na kaszel, z miodem. I tabletki na gorączkę.',
      textFr: 'Bien. Un sirop contre la toux, au miel. Et des comprimés contre la fièvre.',
    },
    {
      id: 'dlg_18_06',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_18_06_a',
          textPl: 'Przepraszam, jestem uczulony na miód.',
          textFr: 'Pardon, je suis allergique au miel.',
          isCorrect: true,
        },
        {
          id: 'dlg_18_06_b',
          textPl: 'Przepraszam, jestem uczulona na miód.',
          textFr: 'Pardon, je suis allergique au miel.',
          isCorrect: false,
          whyWrongFr: '« Uczulona » se dit d\'une femme. Pour un homme : « uczulony ».',
        },
        {
          id: 'dlg_18_06_c',
          textPl: 'Super! Uwielbiam miód!',
          textFr: 'Super ! J\'adore le miel !',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu es allergique au miel !',
        },
      ],
    },
    {
      id: 'dlg_18_07',
      speaker: 'kasia',
      textPl: 'Rozumiem! Syrop bez miodu. Czy ma pan ubezpieczenie?',
      textFr: 'Je comprends ! Un sirop sans miel. Avez-vous une assurance ?',
    },
    {
      id: 'dlg_18_08',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_18_08_a',
          textPl: 'Tak, mam ubezpieczenie.',
          textFr: 'Oui, j\'ai une assurance.',
          isCorrect: true,
        },
        {
          id: 'dlg_18_08_b',
          textPl: 'Tak, mam paszport.',
          textFr: 'Oui, j\'ai un passeport.',
          isCorrect: false,
          whyWrongFr: '« Paszport » = passeport. L\'assurance : « ubezpieczenie ».',
        },
        {
          id: 'dlg_18_08_c',
          textPl: 'Nie, nie mam.',
          textFr: 'Non, je n\'en ai pas.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu as une assurance.',
        },
      ],
    },
    {
      id: 'dlg_18_09',
      speaker: 'kasia',
      textPl: 'Dobrze. Tutaj jest recepta. Proszę iść do apteki.',
      textFr: 'Bien. Voici l\'ordonnance. Allez à la pharmacie.',
    },
    {
      id: 'dlg_18_10',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_18_10_a',
          textPl: 'Dziękuję. Potrzebuję zwolnienia.',
          textFr: 'Merci. J\'ai besoin d\'un arrêt maladie.',
          isCorrect: true,
        },
        {
          id: 'dlg_18_10_b',
          textPl: 'Dziękuję. Potrzebuję zwolnienie.',
          textFr: 'Merci. J\'ai besoin un arrêt maladie.',
          isCorrect: false,
          whyWrongFr: 'Après « Potrzebuję », « zwolnienie » devient « zwolnienia ».',
        },
        {
          id: 'dlg_18_10_c',
          textPl: 'Dziękuję. Potrzebuję lekarza.',
          textFr: 'Merci. J\'ai besoin d\'un médecin.',
          isCorrect: false,
          whyWrongFr: 'Tu es déjà chez la doctoresse ! Ta fiche : il te faut un arrêt maladie.',
        },
      ],
    },
    {
      id: 'dlg_18_11',
      speaker: 'kasia',
      textPl: 'Oczywiście. Zwolnienie na tydzień?',
      textFr: 'Bien sûr. Un arrêt d\'une semaine ?',
    },
    {
      id: 'dlg_18_12',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_18_12_a',
          textPl: 'Tak, na tydzień. Dziękuję bardzo!',
          textFr: 'Oui, pour une semaine. Merci beaucoup !',
          isCorrect: true,
        },
        {
          id: 'dlg_18_12_b',
          textPl: 'Tak, na miesiąc. Dziękuję bardzo!',
          textFr: 'Oui, pour un mois. Merci beaucoup !',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : une semaine (« tydzień »), pas un mois.',
        },
        {
          id: 'dlg_18_12_c',
          textPl: 'Nie, dziękuję.',
          textFr: 'Non, merci.',
          isCorrect: false,
          whyWrongFr: 'Tu en as besoin : ta fiche dit une semaine d\'arrêt.',
        },
      ],
    },
  ],
};

export const DIALOGUE_MODULE_19: ModuleDialogue = {
  id: 'dialogue_module_19',
  moduleId: 'module_19',
  titleFr: 'Samedi ou dimanche ?',
  contextFr: 'Jeudi soir. Kasia, une amie, te propose une sortie. Ta fiche : tu travailles samedi, tu es libre dimanche, tu ne veux pas faire de randonnée sous la pluie, et ton café préféré est sur la place du marché, à côté de l\'église, où tu aimerais retrouver Kasia à 15 h.',
  lines: [
    {
      id: 'dlg_19_01',
      speaker: 'kasia',
      textPl: 'Cześć, Julien! Masz ochotę pojechać w góry w sobotę?',
      textFr: 'Salut, Julien ! Tu as envie d\'aller à la montagne samedi ?',
    },
    {
      id: 'dlg_19_02',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_19_02_a',
          textPl: 'Niestety nie mogę, muszę pracować. Czy może być w niedzielę?',
          textFr: 'Malheureusement je ne peux pas, je dois travailler. Dimanche, c\'est possible ?',
          isCorrect: true,
        },
        {
          id: 'dlg_19_02_b',
          textPl: 'Chętnie! Sobota mi pasuje.',
          textFr: 'Avec plaisir ! Samedi me convient.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu travailles samedi.',
        },
        {
          id: 'dlg_19_02_c',
          textPl: 'Niestety nie mogę, muszę pracować. Może innym razem.',
          textFr: 'Malheureusement je ne peux pas, je dois travailler. Peut-être une autre fois.',
          isCorrect: false,
          whyWrongFr: 'Tu es libre dimanche : propose-le plutôt !',
        },
      ],
    },
    {
      id: 'dlg_19_03',
      speaker: 'kasia',
      textPl: 'W niedzielę? Niestety w niedzielę pada deszcz. A w sobotę świeci słońce!',
      textFr: 'Dimanche ? Malheureusement, dimanche il pleut. Et samedi il y a du soleil !',
    },
    {
      id: 'dlg_19_04',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_19_04_a',
          textPl: 'Szkoda! Może innym razem.',
          textFr: 'Dommage ! Peut-être une autre fois.',
          isCorrect: true,
        },
        {
          id: 'dlg_19_04_b',
          textPl: 'Super! W niedzielę pada deszcz!',
          textFr: 'Super ! Dimanche il pleut !',
          isCorrect: false,
          whyWrongFr: '« Super » = génial : tu ne veux pas marcher sous la pluie.',
        },
        {
          id: 'dlg_19_04_c',
          textPl: 'Chętnie! W niedzielę jadę w góry!',
          textFr: 'Avec plaisir ! Dimanche je vais à la montagne !',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu ne veux pas faire de randonnée sous la pluie.',
        },
      ],
    },
    {
      id: 'dlg_19_05',
      speaker: 'kasia',
      textPl: 'To zapraszam cię na kawę w niedzielę. Masz ochotę?',
      textFr: 'Alors je t\'invite à prendre un café dimanche. Ça te dit ?',
    },
    {
      id: 'dlg_19_06',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_19_06_a',
          textPl: 'Chętnie! W niedzielę mi pasuje.',
          textFr: 'Avec plaisir ! Dimanche me convient.',
          isCorrect: true,
        },
        {
          id: 'dlg_19_06_b',
          textPl: 'Niestety nie mogę, muszę pracować.',
          textFr: 'Malheureusement je ne peux pas, je dois travailler.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu es libre dimanche.',
        },
        {
          id: 'dlg_19_06_c',
          textPl: 'Chętnie! W sobotę mi pasuje.',
          textFr: 'Avec plaisir ! Samedi me convient.',
          isCorrect: false,
          whyWrongFr: 'Kasia propose dimanche. Samedi, tu travailles.',
        },
      ],
    },
    {
      id: 'dlg_19_07',
      speaker: 'kasia',
      textPl: 'Super! Gdzie się spotkamy i o której?',
      textFr: 'Super ! Où se retrouve-t-on, et à quelle heure ?',
    },
    {
      id: 'dlg_19_08',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_19_08_a',
          textPl: 'Na rynku, obok kościoła. O trzeciej.',
          textFr: 'Sur la place du marché, à côté de l\'église. À trois heures.',
          isCorrect: true,
        },
        {
          id: 'dlg_19_08_b',
          textPl: 'Do rynku, obok kościoła. O trzeciej.',
          textFr: 'Vers la place du marché, à côté de l\'église. À trois heures.',
          isCorrect: false,
          whyWrongFr: '« Do rynku » = vers la place (direction). Pour un lieu de rendez-vous : « na rynku ».',
        },
        {
          id: 'dlg_19_08_c',
          textPl: 'Na rynku, naprzeciwko szpitala. O trzeciej.',
          textFr: 'Sur la place du marché, en face de l\'hôpital. À trois heures.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : à côté de l\'église (« obok kościoła »), pas en face de l\'hôpital.',
        },
      ],
    },
    {
      id: 'dlg_19_09',
      speaker: 'kasia',
      textPl: 'Dobrze! Do zobaczenia w niedzielę na rynku!',
      textFr: 'D\'accord ! À dimanche sur la place du marché !',
    },
    {
      id: 'dlg_19_10',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_19_10_a',
          textPl: 'Do zobaczenia! W niedzielę pada deszcz, w kawiarni jest ciepło!',
          textFr: 'À bientôt ! Dimanche, il pleut, mais au café il fait doux !',
          isCorrect: true,
        },
        {
          id: 'dlg_19_10_b',
          textPl: 'Do zobaczenia! W niedzielę świeci słońce, w kawiarni jest zimno!',
          textFr: 'À bientôt ! Dimanche il y a du soleil, au café il fait froid !',
          isCorrect: false,
          whyWrongFr: 'Kasia a dit qu\'il pleut dimanche, pas qu\'il y a du soleil.',
        },
        {
          id: 'dlg_19_10_c',
          textPl: 'Do zobaczenia! W niedzielę pada śnieg, w kawiarni jest gorąco!',
          textFr: 'À bientôt ! Dimanche il neige, au café il fait chaud !',
          isCorrect: false,
          whyWrongFr: 'Dimanche, il pleut, il ne neige pas. Et au café, il fait doux (« ciepło »), pas très chaud.',
        },
      ],
    },
  ],
};

export const DIALOGUE_MODULE_20: ModuleDialogue = {
  id: 'dialogue_module_20',
  moduleId: 'module_20',
  titleFr: 'Une soirée cinéma manquée',
  contextFr: 'Dimanche. Hier à 19 h, Kasia t\'attendait au cinéma. Tu ne t\'es pas présenté : tu as travaillé jusqu\'à 20 h et tu as oublié. Ta fiche : tu t\'excuses, tu proposes le cinéma samedi prochain à 19 h, tu t\'occupes des billets (que tu achèteras demain) et tu veux te faire pardonner.',
  lines: [
    {
      id: 'dlg_20_01',
      speaker: 'kasia',
      textPl: 'Cześć, Julien! Wczoraj o siódmej byłam w kinie. Gdzie byłeś?',
      textFr: 'Salut, Julien ! Hier à sept heures, j\'étais au cinéma. Où étais-tu ?',
    },
    {
      id: 'dlg_20_02',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_20_02_a',
          textPl: 'Przepraszam! Pracowałem do ósmej, dlatego zapomniałem.',
          textFr: 'Pardon ! J\'ai travaillé jusqu\'à huit heures, c\'est pourquoi j\'ai oublié.',
          isCorrect: true,
        },
        {
          id: 'dlg_20_02_b',
          textPl: 'Przepraszam! Pracowałem do ósmej, bo zapomniałem.',
          textFr: 'Pardon ! J\'ai travaillé jusqu\'à huit heures, parce que j\'ai oublié.',
          isCorrect: false,
          whyWrongFr: '« Bo » = parce que : « J\'ai travaillé jusqu\'à huit heures parce que j\'ai oublié » n\'a pas de sens.',
        },
        {
          id: 'dlg_20_02_c',
          textPl: 'Przepraszam! Spałem do ósmej, dlatego zapomniałem.',
          textFr: 'Pardon ! J\'ai dormi jusqu\'à huit heures, c\'est pourquoi j\'ai oublié.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu as travaillé (« pracowałem »), tu n\'as pas dormi.',
        },
      ],
    },
    {
      id: 'dlg_20_03',
      speaker: 'kasia',
      textPl: 'Nic się nie stało. Poszłam sama.',
      textFr: 'Ce n\'est pas grave. J\'y suis allée seule.',
    },
    {
      id: 'dlg_20_04',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_20_04_a',
          textPl: 'Naprawdę przepraszam! Co powiesz na kino w sobotę?',
          textFr: 'Vraiment désolé ! Que dirais-tu du cinéma samedi ?',
          isCorrect: true,
        },
        {
          id: 'dlg_20_04_b',
          textPl: 'Naprawdę przepraszam! Co powiesz na kino wczoraj?',
          textFr: 'Vraiment désolé ! Que dirais-tu du cinéma hier ?',
          isCorrect: false,
          whyWrongFr: '« Wczoraj » = hier : tu proposes samedi prochain.',
        },
        {
          id: 'dlg_20_04_c',
          textPl: 'Naprawdę przepraszam! Poszedłem do kina w sobotę.',
          textFr: 'Vraiment désolé ! Je suis allé au cinéma samedi.',
          isCorrect: false,
          whyWrongFr: '« Poszedłem » = je suis allé (passé). Samedi n\'est pas encore passé.',
        },
      ],
    },
    {
      id: 'dlg_20_05',
      speaker: 'kasia',
      textPl: 'W sobotę? Dobrze! O której?',
      textFr: 'Samedi ? D\'accord ! À quelle heure ?',
    },
    {
      id: 'dlg_20_06',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_20_06_a',
          textPl: 'Spotkajmy się o siódmej.',
          textFr: 'Retrouvons-nous à sept heures.',
          isCorrect: true,
        },
        {
          id: 'dlg_20_06_b',
          textPl: 'Spotkajmy się o szóstej.',
          textFr: 'Retrouvons-nous à six heures.',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : 19 h, soit « siódma ».',
        },
        {
          id: 'dlg_20_06_c',
          textPl: 'Spotkajmy się o siódmej rano.',
          textFr: 'Retrouvons-nous à sept heures du matin.',
          isCorrect: false,
          whyWrongFr: '« Rano » = le matin : le cinéma à 7 h du matin ? Ta fiche : 19 h.',
        },
      ],
    },
    {
      id: 'dlg_20_07',
      speaker: 'kasia',
      textPl: 'Dobrze. Kto kupi bilety?',
      textFr: 'D\'accord. Qui achète les billets ?',
    },
    {
      id: 'dlg_20_08',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_20_08_a',
          textPl: 'Ja kupię bilety jutro.',
          textFr: 'Moi, j\'achèterai les billets demain.',
          isCorrect: true,
        },
        {
          id: 'dlg_20_08_b',
          textPl: 'Ja kupiłem bilety wczoraj.',
          textFr: 'Moi, j\'ai acheté les billets hier.',
          isCorrect: false,
          whyWrongFr: 'Hier, tu as oublié le cinéma. Ta fiche : tu les achèteras demain (futur : « kupię »).',
        },
        {
          id: 'dlg_20_08_c',
          textPl: 'Ja kupię bilety wczoraj.',
          textFr: 'Moi, j\'achèterai les billets hier.',
          isCorrect: false,
          whyWrongFr: '« Kupię » (futur) ne va pas avec « wczoraj » (hier).',
        },
      ],
    },
    {
      id: 'dlg_20_09',
      speaker: 'kasia',
      textPl: 'Super! Mam nadzieję, że tym razem nie zapomnisz!',
      textFr: 'Super ! J\'espère que cette fois tu n\'oublieras pas !',
    },
    {
      id: 'dlg_20_10',
      speaker: 'learner',
      choices: [
        {
          id: 'dlg_20_10_a',
          textPl: 'Na pewno nie zapomnę!',
          textFr: 'Sûrement pas !',
          isCorrect: true,
        },
        {
          id: 'dlg_20_10_b',
          textPl: 'Na pewno zapomnę!',
          textFr: 'C\'est sûr que j\'oublierai !',
          isCorrect: false,
          whyWrongFr: 'Ta fiche : tu veux te faire pardonner.',
        },
        {
          id: 'dlg_20_10_c',
          textPl: 'Nie ma za co!',
          textFr: 'De rien !',
          isCorrect: false,
          whyWrongFr: '« Nie ma za co » répond à un merci, et Kasia ne t\'a pas remercié.',
        },
      ],
    },
  ],
};

export const ALL_MODULE_DIALOGUES: ModuleDialogue[] = [
  DIALOGUE_MODULE_2,
  DIALOGUE_MODULE_3,
  DIALOGUE_MODULE_4,
  DIALOGUE_MODULE_5,
  DIALOGUE_MODULE_6,
  DIALOGUE_MODULE_7,
  DIALOGUE_MODULE_8,
  DIALOGUE_MODULE_9,
  DIALOGUE_MODULE_10,
  DIALOGUE_MODULE_11,
  DIALOGUE_MODULE_12,
  DIALOGUE_MODULE_13,
  DIALOGUE_MODULE_14,
  DIALOGUE_MODULE_15,
  DIALOGUE_MODULE_16,
  DIALOGUE_MODULE_17,
  DIALOGUE_MODULE_18,
  DIALOGUE_MODULE_19,
  DIALOGUE_MODULE_20,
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
