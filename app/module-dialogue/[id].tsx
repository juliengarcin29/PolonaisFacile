// ============================================================
// app/module-dialogue/[id].tsx
// Écran de jeu de rôle - Dialogue récapitulatif de module
// ============================================================

import { useState, useEffect, useRef, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  ActivityIndicator, Dimensions,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useContentLang } from '@/hooks/useContentLang';
import { useGamification } from '@/hooks/useGamification';
import { useFlashcardAudio } from '@/hooks/useAudio';
import {
  getModuleDialogue,
  getDialogueAudioKey,
  type ModuleDialogue,
  type LearnerChoice,
} from '@/content/dialogues/moduleDialogues';
import {
  shuffleChoicesSeeded,
  advanceDialogueState,
  computeDialogueResult,
} from '@/utils/dialogueEngine';
import { getAudioUrl } from '@/utils/media';
import { COLORS, SPACING, BORDER_RADIUS } from '@/constants';

const SUCCESS_COLOR: string = '#22C55E';
const SUCCESS_LIGHT: string = '#DCFCE7';
const ERROR_COLOR: string = '#EF4444';
const ERROR_LIGHT: string = '#FEE2E2';

interface ActiveBubble {
  id: string;
  speaker: 'kasia' | 'learner';
  textPl: string;
  textFr: string;
  audioKey: string;
}

export default function ModuleDialogueScreen() {
  const { t } = useTranslation();
  const lang = useContentLang();
  const { id, test } = useLocalSearchParams<{ id: string; test?: string }>();
  const isTestMode = __DEV__ && test === '1';
  const { completeLesson } = useGamification();
  const { playCard, stop } = useFlashcardAudio();

  const [dialogueSeed, setDialogueSeed] = useState(() => Math.floor(Math.random() * 1000000));
  const [dialogue, setDialogue] = useState<ModuleDialogue | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // État de la conversation (identifiants uniquement pour supporter le changement de langue)
  const [playedLineIds, setPlayedLineIds] = useState<string[]>([]);
  const [selectedChoiceIds, setSelectedChoiceIds] = useState<Record<string, string>>({});
  const [learnerTurnIndex, setLearnerTurnIndex] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const errorsPerTurnRef = useRef<number[]>([]);
  const [disabledChoiceIds, setDisabledChoiceIds] = useState<Set<string>>(new Set());
  const [wrongExplanationChoiceId, setWrongExplanationChoiceId] = useState<string | null>(null);
  const [showTranslation, setShowTranslation] = useState(false);
  const [contextOpen, setContextOpen] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isKasiaSpeaking, setIsKasiaSpeaking] = useState(false);
  const [isLearnerSpeaking, setIsLearnerSpeaking] = useState(false);

  const scrollRef = useRef<ScrollView>(null);
  const completingRef = useRef(false);
  const isBusyRef = useRef(false);
  const audioTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startTimeRef = useRef(Date.now());
  const stopRef = useRef(stop);

  useEffect(() => {
    stopRef.current = stop;
  }, [stop]);

  // Nettoyage au démontage uniquement (deps [])
  useEffect(() => {
    return () => {
      if (audioTimerRef.current) clearTimeout(audioTimerRef.current);
      stopRef.current();
    };
  }, []);

  // Play Kasia Audio with callback & safety timeout
  const playKasiaLineAudio = (audioKey: string, textPl: string) => {
    setIsKasiaSpeaking(true);
    const calcDelayMs = Math.min(8000, 700 + textPl.length * 70);

    let doneFired = false;
    const finishKasiaSpeaking = () => {
      if (doneFired) return;
      doneFired = true;
      setIsKasiaSpeaking(false);
      if (audioTimerRef.current) clearTimeout(audioTimerRef.current);
    };

    if (audioTimerRef.current) clearTimeout(audioTimerRef.current);
    audioTimerRef.current = setTimeout(finishKasiaSpeaking, calcDelayMs);

    playCard(getAudioUrl(audioKey), textPl, 'pl-PL', finishKasiaSpeaking);
  };

  // 1. Chargement initial du dialogue
  useEffect(() => {
    if (id) {
      const modNum = id.replace('dialogue_module_', '');
      const data = getModuleDialogue(`module_${modNum}`, lang);
      if (data) {
        setDialogue(data);
        if (playedLineIds.length === 0) {
          const adv = advanceDialogueState(data.lines, 0);
          if (adv.kasiaLines.length > 0) {
            setPlayedLineIds(adv.kasiaLines.map(l => l.id));
            const firstLine = adv.kasiaLines[0];
            const audioKey = getDialogueAudioKey(firstLine);
            if (firstLine.textPl) {
              playKasiaLineAudio(audioKey, firstLine.textPl);
            }
          }
          setCurrentIndex(adv.newCurrentIndex);
        }
      }
      setIsLoading(false);
    }
  }, [id]);

  // Dialogue courant résolu à chaque rendu dans la langue active
  const localizedDialogue = useMemo(() => {
    if (!dialogue) return null;
    return getModuleDialogue(dialogue.moduleId, lang) ?? dialogue;
  }, [dialogue, lang]);

  // Récupération dynamique des répliques jouées pour le rendu
  const activeDisplayBubbles = useMemo(() => {
    if (!localizedDialogue) return [];
    return playedLineIds.map(lineId => {
      const line = localizedDialogue.lines.find(l => l.id === lineId);
      if (!line) return null;

      if (line.speaker === 'kasia') {
        return {
          id: line.id,
          speaker: 'kasia' as const,
          textPl: line.textPl ?? '',
          textFr: line.textFr ?? '',
          audioKey: getDialogueAudioKey(line),
        };
      }

      // Learner
      const choiceId = selectedChoiceIds[line.id];
      const choice = line.choices?.find(c => c.id === choiceId);
      if (!choice) return null;

      return {
        id: `${line.id}_${choice.id}`,
        speaker: 'learner' as const,
        textPl: choice.textPl,
        textFr: choice.textFr,
        audioKey: getDialogueAudioKey(line),
      };
    }).filter((b): b is NonNullable<typeof b> => b !== null);
  }, [localizedDialogue, playedLineIds, selectedChoiceIds]);

  const learnerLines = useMemo(() => {
    return localizedDialogue?.lines.filter(l => l.speaker === 'learner') ?? [];
  }, [localizedDialogue]);

  const currentLine = localizedDialogue?.lines[currentIndex];

  // Choix mélangés pour le tour de l'élève
  const currentChoices = useMemo(() => {
    if (!currentLine || currentLine.speaker !== 'learner' || !currentLine.choices) return [];
    return shuffleChoicesSeeded(currentLine.choices, dialogueSeed + currentIndex);
  }, [currentLine, dialogueSeed, currentIndex]);

  // Explication d'erreur courante résolue dans la langue active
  const currentWrongExplanation = useMemo(() => {
    if (!wrongExplanationChoiceId || !currentLine?.choices) return null;
    const choice = currentLine.choices.find(c => c.id === wrongExplanationChoiceId);
    return choice?.whyWrongFr ?? null;
  }, [wrongExplanationChoiceId, currentLine]);

  // Défilement automatique vers la dernière bulle
  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [activeDisplayBubbles, wrongExplanationChoiceId, isCompleted]);

  // Gestion du choix de l'élève
  const handleSelectChoice = (choice: LearnerChoice) => {
    if (!currentLine || currentLine.speaker !== 'learner' || isKasiaSpeaking || isLearnerSpeaking || isBusyRef.current) return;

    if (choice.isCorrect) {
      if (learnerTurnIndex === 0) {
        setContextOpen(false);
      }
      isBusyRef.current = true;
      setIsLearnerSpeaking(true);
      setWrongExplanationChoiceId(null);
      setDisabledChoiceIds(new Set());

      // 1. Enregistrer le choix de l'élève et la ligne jouée (sans doublon)
      setSelectedChoiceIds(prev => ({ ...prev, [currentLine.id]: choice.id }));
      setPlayedLineIds(prev => prev.includes(currentLine.id) ? prev : [...prev, currentLine.id]);

      // Enregistrer 0 erreur pour ce tour si premier essai
      if (errorsPerTurnRef.current[learnerTurnIndex] === undefined) {
        errorsPerTurnRef.current[learnerTurnIndex] = 0;
      }

      // 2. Prononcer la réplique de l'élève
      const audioKey = getDialogueAudioKey(currentLine);
      const learnerTextLength = choice.textPl.length;
      const calcLearnerDelayMs = Math.min(8000, 700 + learnerTextLength * 70);

      let learnerAudioDone = false;

      const triggerNextSequence = () => {
        if (learnerAudioDone) return;
        learnerAudioDone = true;
        setIsLearnerSpeaking(false);
        if (audioTimerRef.current) clearTimeout(audioTimerRef.current);

        const adv = advanceDialogueState(localizedDialogue!.lines, currentIndex + 1);

        if (adv.kasiaLines.length > 0) {
          setPlayedLineIds(prev => {
            const newIds = adv.kasiaLines.map(l => l.id).filter(id => !prev.includes(id));
            return newIds.length > 0 ? [...prev, ...newIds] : prev;
          });
          const firstKasia = adv.kasiaLines[0];
          if (firstKasia.textPl) {
            playKasiaLineAudio(getDialogueAudioKey(firstKasia), firstKasia.textPl);
          }
        }

        if (adv.nextLearnerLineIndex !== null) {
          setCurrentIndex(adv.nextLearnerLineIndex);
          setLearnerTurnIndex(prev => prev + 1);
          isBusyRef.current = false;
        } else {
          // Dialogue terminé !
          setIsCompleted(true);
          isBusyRef.current = false;
          if (!isTestMode && !completingRef.current && id) {
            completingRef.current = true;
            const res = computeDialogueResult(errorsPerTurnRef.current, learnerLines.length);
            const timeSpentSeconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
            completeLesson(id, res.score, res.total, timeSpentSeconds);
          }
        }
      };

      if (audioTimerRef.current) clearTimeout(audioTimerRef.current);
      audioTimerRef.current = setTimeout(triggerNextSequence, calcLearnerDelayMs);

      playCard(getAudioUrl(audioKey), choice.textPl, 'pl-PL', triggerNextSequence);
    } else {
      // Mauvaise réponse
      setDisabledChoiceIds(prev => new Set(prev).add(choice.id));
      setWrongExplanationChoiceId(choice.id);

      errorsPerTurnRef.current[learnerTurnIndex] = (errorsPerTurnRef.current[learnerTurnIndex] ?? 0) + 1;
    }
  };

  const result = useMemo(() => computeDialogueResult(errorsPerTurnRef.current, learnerLines.length), [errorsPerTurnRef.current, learnerLines.length, isCompleted]);

  // Action Terminer
  const handleFinish = () => {
    router.back();
  };

  // Action Rejouer
  const handleReplay = () => {
    if (audioTimerRef.current) clearTimeout(audioTimerRef.current);
    stop();

    setDialogueSeed(Math.floor(Math.random() * 1000000));
    setPlayedLineIds([]);
    setSelectedChoiceIds({});
    setLearnerTurnIndex(0);
    setCurrentIndex(0);
    errorsPerTurnRef.current = [];
    setDisabledChoiceIds(new Set());
    setWrongExplanationChoiceId(null);
    setContextOpen(true);
    setIsCompleted(false);

    if (localizedDialogue) {
      const adv = advanceDialogueState(localizedDialogue.lines, 0);
      if (adv.kasiaLines.length > 0) {
        setPlayedLineIds(adv.kasiaLines.map(l => l.id));
        const firstLine = adv.kasiaLines[0];
        const audioKey = getDialogueAudioKey(firstLine);
        if (firstLine.textPl) {
          playKasiaLineAudio(audioKey, firstLine.textPl);
        }
      }
      setCurrentIndex(adv.newCurrentIndex);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={md.safe}>
        <ActivityIndicator color={COLORS.primary} style={{ flex: 1 }} />
      </SafeAreaView>
    );
  }

  if (!localizedDialogue) {
    return (
      <SafeAreaView style={md.safe}>
        <View style={md.errorWrap}>
          <Text style={md.errorTitle}>{t('module_dialogue.error_title')}</Text>
          <Text style={md.errorDesc}>{t('module_dialogue.error_desc')}</Text>
          <TouchableOpacity style={md.backBtn} onPress={() => router.back()}>
            <Text style={md.backBtnTxt}>{t('module_dialogue.back')}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={md.safe} edges={['top', 'bottom']}>
      {isTestMode && (
        <View style={md.testBanner}>
          <Text style={md.testBannerTxt}>🧪 MODE TEST : rien n'est enregistré</Text>
        </View>
      )}
      {/* Header & Contexte */}
      <View style={md.header}>
        <TouchableOpacity style={md.closeBtn} onPress={() => router.back()}>
          <Text style={md.closeTxt}>✕</Text>
        </TouchableOpacity>
        <View style={md.headerCenter}>
          <Text style={md.headerTitle} numberOfLines={1} ellipsizeMode="tail">
            {localizedDialogue.titleFr}
          </Text>
          <Text style={md.headerSub}>
            {t('module_dialogue.turn_counter', { n: Math.min(learnerTurnIndex + 1, learnerLines.length), total: learnerLines.length })}
          </Text>
        </View>
        <TouchableOpacity
          style={[md.tradBtn, showTranslation && md.tradBtnActive]}
          onPress={() => setShowTranslation(!showTranslation)}
        >
          <Text style={[md.tradBtnTxt, showTranslation && md.tradBtnTxtActive]}>
            {t('module_dialogue.btn_trad')}
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={md.contextBanner}
        onPress={() => setContextOpen(prev => !prev)}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={localizedDialogue.contextFr}
      >
        <Text style={md.contextTxt} numberOfLines={contextOpen ? undefined : 2} ellipsizeMode="tail">
          💬 {localizedDialogue.contextFr} {contextOpen ? '▴' : '▾'}
        </Text>
      </TouchableOpacity>

      {/* Flux conversationnel */}
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={md.scrollContent}
      >
        {activeDisplayBubbles.map((b) => {
          const isKasia = b.speaker === 'kasia';
          const partnerName = localizedDialogue.partnerNameFr || t('module_dialogue.kasia');
          const partnerInitial = (localizedDialogue.partnerNameFr ? localizedDialogue.partnerNameFr[0] : 'K').toUpperCase();

          return (
            <View key={b.id} style={[md.bubbleRow, isKasia ? md.bubbleRowLeft : md.bubbleRowRight]}>
              <View style={[md.avatar, { backgroundColor: isKasia ? COLORS.primary + '20' : SUCCESS_COLOR + '20' }]}>
                <Text style={md.avatarTxt}>{isKasia ? partnerInitial : 'J'}</Text>
              </View>
              <View style={[md.bubble, isKasia ? md.bubbleLeft : md.bubbleRight]}>
                <Text style={md.speakerName}>{isKasia ? partnerName : t('module_dialogue.learner')}</Text>
                <Text style={md.bubbleTextPl}>{b.textPl}</Text>
                {showTranslation && !!b.textFr && (
                  <Text style={md.bubbleTextFr}>{b.textFr}</Text>
                )}
                <TouchableOpacity
                  style={md.audioBtn}
                  onPress={() => playCard(getAudioUrl(b.audioKey), b.textPl)}
                >
                  <Text style={md.audioBtnTxt}>🔊</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

        {/* Explication d'erreur */}
        {!!currentWrongExplanation && (
          <View style={md.wrongBox}>
            <Text style={md.wrongTitle}>💡 {t('module_dialogue.not_quite')}</Text>
            <Text style={md.wrongTxt}>{currentWrongExplanation}</Text>
          </View>
        )}

        {/* Écran de Fin (Carte de score dans le flux) */}
        {isCompleted && (
          <View style={md.completedCard}>
            <Text style={md.completedEmoji}>🎉</Text>
            <Text style={md.completedTitle}>{t('module_dialogue.chapter_completed')}</Text>
            <Text style={md.starsTxt}>{'⭐'.repeat(result.stars)}</Text>
            <Text style={md.completedScore}>
              {t('module_dialogue.completed_score', { score: result.score, total: result.total })}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Barre fixe en bas pour les boutons de fin */}
      {isCompleted && (
        <View style={md.bottomBar}>
          <TouchableOpacity style={md.finishBtnFull} onPress={handleFinish}>
            <Text style={md.finishBtnTxt}>{t('module_dialogue.btn_back_chapter')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={md.replayBtnFull} onPress={handleReplay}>
            <Text style={md.replayBtnTxt}>🔄 {t('module_dialogue.btn_replay')}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Tiroir de propositions de l'élève (limité à ~45% de la hauteur) */}
      {!isCompleted && currentLine?.speaker === 'learner' && (
        <View style={md.choicesDrawer}>
          <Text style={md.choicesTitle}>
            {isKasiaSpeaking
              ? `🎧 ${t('module_dialogue.listening_partner', { name: localizedDialogue.partnerNameFr || t('module_dialogue.kasia') })}`
              : t('module_dialogue.choose_response')}
          </Text>
          <ScrollView style={{ maxHeight: Dimensions.get('window').height * 0.45 }} nestedScrollEnabled showsVerticalScrollIndicator={false}>
            <View style={{ gap: 10 }}>
              {currentChoices.map((choice) => {
                const isBusy = isKasiaSpeaking || isLearnerSpeaking || isBusyRef.current;
                const isWrong = disabledChoiceIds.has(choice.id);
                const isDisabled = isBusy || isWrong;
                return (
                  <TouchableOpacity
                    key={choice.id}
                    style={[md.choiceBtn, isWrong && md.choiceBtnDisabled, isBusy && { opacity: 0.5 }]}
                    onPress={() => handleSelectChoice(choice)}
                    disabled={isDisabled}
                  >
                    <Text style={[md.choiceTxtPl, isWrong && md.choiceTxtDisabled]}>
                      {choice.textPl}
                    </Text>
                    {showTranslation && !!choice.textFr && (
                      <Text style={md.choiceTxtFr}>{choice.textFr}</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </View>
      )}
    </SafeAreaView>
  );
}

const md = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F9FA' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: '#E5E7EB',
  },
  testBanner: {
    backgroundColor: '#8B5CF6', paddingVertical: 6, paddingHorizontal: 12, alignItems: 'center',
  },
  testBannerTxt: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  closeBtn: { padding: 8 },
  closeTxt: { fontSize: 20, color: COLORS.textMuted, fontWeight: '700' },
  headerCenter: { flex: 1, alignItems: 'center', marginHorizontal: 8 },
  headerTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  headerSub: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
  tradBtn: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: BORDER_RADIUS.md,
    backgroundColor: '#F3F4F6', borderWidth: 1, borderColor: '#E5E7EB',
  },
  tradBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tradBtnTxt: { fontSize: 12, fontWeight: '800', color: COLORS.textMuted },
  tradBtnTxtActive: { color: COLORS.white },

  contextBanner: {
    backgroundColor: '#EFF6FF', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm,
    borderBottomWidth: 1, borderBottomColor: '#DBEAFE',
  },
  contextTxt: { fontSize: 13, color: '#1E40AF', fontWeight: '600' },

  scrollContent: { padding: SPACING.lg, gap: 16, paddingBottom: 40 },

  bubbleRow: { flexDirection: 'row', gap: 10, maxWidth: '85%' },
  bubbleRowLeft: { alignSelf: 'flex-start' },
  bubbleRowRight: { alignSelf: 'flex-end', flexDirection: 'row-reverse' },

  avatar: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarTxt: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },

  bubble: {
    padding: 12, borderRadius: BORDER_RADIUS.lg, gap: 4, position: 'relative',
  },
  bubbleLeft: { backgroundColor: COLORS.white, borderWidth: 1, borderColor: '#E5E7EB' },
  bubbleRight: { backgroundColor: SUCCESS_LIGHT, borderWidth: 1, borderColor: SUCCESS_COLOR + '40' },

  speakerName: { fontSize: 11, fontWeight: '800', color: COLORS.textMuted },
  bubbleTextPl: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  bubbleTextFr: { fontSize: 13, color: COLORS.textMuted, fontStyle: 'italic' },

  audioBtn: { alignSelf: 'flex-end', marginTop: 4 },
  audioBtnTxt: { fontSize: 14 },

  wrongBox: {
    backgroundColor: ERROR_LIGHT, padding: SPACING.md, borderRadius: BORDER_RADIUS.md,
    borderWidth: 1, borderColor: ERROR_COLOR + '40', gap: 4,
  },
  wrongTitle: { fontSize: 14, fontWeight: '800', color: ERROR_COLOR },
  wrongTxt: { fontSize: 13, color: COLORS.textPrimary, fontWeight: '600' },

  completedCard: {
    backgroundColor: COLORS.white, padding: SPACING.xl, borderRadius: BORDER_RADIUS.xl,
    alignItems: 'center', gap: 12, borderWidth: 2, borderColor: SUCCESS_COLOR + '40',
    marginTop: 20,
  },
  completedEmoji: { fontSize: 40 },
  completedTitle: { fontSize: 20, fontWeight: '900', color: COLORS.textPrimary },
  starsTxt: { fontSize: 28 },
  completedScore: { fontSize: 14, color: COLORS.textMuted, fontWeight: '700' },

  bottomBar: {
    backgroundColor: COLORS.white, padding: SPACING.lg, gap: 10,
    borderTopWidth: 1, borderTopColor: '#E5E7EB',
  },
  finishBtnFull: {
    backgroundColor: COLORS.primary, paddingVertical: 14, borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
  },
  finishBtnTxt: { color: COLORS.white, fontSize: 15, fontWeight: '800' },
  replayBtnFull: {
    backgroundColor: '#F3F4F6', paddingVertical: 12, borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB',
  },
  replayBtnTxt: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800' },

  choicesDrawer: {
    backgroundColor: COLORS.white, padding: SPACING.lg, gap: 10,
    borderTopWidth: 1, borderTopColor: '#E5E7EB',
  },
  choicesTitle: { fontSize: 13, fontWeight: '800', color: COLORS.textMuted, marginBottom: 4 },
  choiceBtn: {
    backgroundColor: '#F9FAFB', padding: 14, borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1.5, borderColor: '#E5E7EB', gap: 2,
  },
  choiceBtnDisabled: { backgroundColor: ERROR_LIGHT, borderColor: ERROR_COLOR + '40', opacity: 0.6 },
  choiceTxtPl: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  choiceTxtFr: { fontSize: 12, color: COLORS.textMuted },
  choiceTxtDisabled: { color: ERROR_COLOR, textDecorationLine: 'line-through' },

  errorWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl, gap: 12 },
  errorTitle: { fontSize: 20, fontWeight: '900', color: COLORS.textPrimary },
  errorDesc: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center' },
  backBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 20, paddingVertical: 12, borderRadius: BORDER_RADIUS.lg },
  backBtnTxt: { color: COLORS.white, fontWeight: '800', fontSize: 14 },
});