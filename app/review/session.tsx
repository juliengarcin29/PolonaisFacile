// ============================================================
// app/review/session.tsx — Écran de session jouable (Réviser v2)
// ============================================================

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  ScrollView, View, Text, TouchableOpacity, StyleSheet, Alert, BackHandler
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { COLORS, SPACING, BORDER_RADIUS } from '@/constants';
import { useUserStore } from '@/store/userStore';
import { useContentLang } from '@/hooks/useContentLang';
import { useFlashcardAudio } from '@/hooks/useAudio';
import { useGamification } from '@/hooks/useGamification';
import { getAudioUrl } from '@/utils/media';
import { toDateKey, computeStreak } from '@/utils/activityUtils';
import {
  buildReviewSession,
  submitAnswer,
  getCurrentItem,
  computeSessionSummary,
  computeSessionXp,
  evaluateChoice,
  evaluateTrueFalse,
  getProgressDots,
  getNewIntroducedToday,
  ReviewSessionState,
  FirstAttempt,
} from '@/utils/reviewSession';
import { CORRECT_AUTO, FAUX_AUTO } from '@/utils/srsEngine';
import { hashString } from '@/utils/reviewCardGenerator';

import { ReviewSessionHeader } from '@/components/review/ReviewSessionHeader';
import { EmojiQcmCard } from '@/components/review/EmojiQcmCard';
import { TrueFalseCard } from '@/components/review/TrueFalseCard';
import { FlipCardSelfEval } from '@/components/review/FlipCardSelfEval';
import { ReviewSummaryView } from '@/components/review/ReviewSummaryView';

export default function ReviewSessionScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { user, applyCardReview } = useUserStore();
  const contentLang = useContentLang();
  const { playCard, stop, isPlaying } = useFlashcardAudio();
  const { awardXP, applyStreakProgress } = useGamification();

  // Capture de la série avant le démarrage de la session
  const streakBeforeRef = useRef<number>(
    computeStreak(user?.activityLog, toDateKey()).currentStreak
  );
  const hasCreditedXpRef = useRef<boolean>(false);

  // Construction de la session UNE SEULE FOIS à l'ouverture
  const [sessionState, setSessionState] = useState<ReviewSessionState>(() => {
    const todayKey = toDateKey();
    const seed = hashString(todayKey);
    const newIntroducedToday = getNewIntroducedToday(user?.activityLog, todayKey);
    return buildReviewSession(user?.progress?.srsCards, todayKey, contentLang, seed, newIntroducedToday);
  });

  const [phase, setPhase] = useState<'question' | 'feedback'>('question');
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | undefined>(undefined);
  const [userSaysTrue, setUserSaysTrue] = useState<boolean | undefined>(undefined);
  const [isCorrect, setIsCorrect] = useState<boolean | undefined>(undefined);
  const [currentFirstAttempt, setCurrentFirstAttempt] = useState<FirstAttempt | undefined>(undefined);

  const pendingStateRef = useRef<ReviewSessionState | null>(null);
  const isBusyRef = useRef<boolean>(false);
  const cardSeqRef = useRef<number>(0);

  // Crédit d'XP UNIQUE et mise à jour de la série à la fin de la session
  useEffect(() => {
    if (sessionState.isCompleted && !hasCreditedXpRef.current) {
      hasCreditedXpRef.current = true;
      const summary = computeSessionSummary(sessionState);
      const xpEarned = computeSessionXp(summary);
      if (xpEarned > 0) {
        awardXP(xpEarned, '🎴 Session de révision terminée !');
      }
      applyStreakProgress(streakBeforeRef.current);
    }
  }, [sessionState.isCompleted, awardXP, applyStreakProgress, sessionState]);

  // Couper l'audio au démontage de l'écran
  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  // Incrémenter la séquence à chaque changement d'index et couper l'audio
  useEffect(() => {
    cardSeqRef.current += 1;
    stop();
  }, [sessionState.index, stop]);

  // Demande de confirmation de sortie
  const handleQuitConfirmation = useCallback(() => {
    stop();
    Alert.alert(
      t('review_v2.session.quit_title'),
      t('review_v2.session.quit_body'),
      [
        { text: t('review_v2.session.cancel'), style: 'cancel' },
        {
          text: t('review_v2.session.quit_btn'),
          style: 'destructive',
          onPress: () => {
            stop();
            router.replace('/(tabs)/review');
          },
        },
      ]
    );
  }, [t, stop]);

  // Intercepter le bouton retour Android
  useEffect(() => {
    const onBackPress = () => {
      stop();
      handleQuitConfirmation();
      return true;
    };
    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => subscription.remove();
  }, [handleQuitConfirmation, stop]);

  const currentItem = getCurrentItem(sessionState);

  // Lecture audio déterministe et sécurisée contre les courses
  const handlePlayCurrentAudio = useCallback(() => {
    if (!currentItem) return;
    const localSeq = cardSeqRef.current;
    const targetAudioUrl = getAudioUrl(currentItem.cardData.audioId);
    const textToSpeak = currentItem.cardData.ttsText ?? currentItem.cardData.front;

    if (localSeq === cardSeqRef.current) {
      playCard(targetAudioUrl, textToSpeak, 'pl-PL');
    }
  }, [currentItem, playCard]);

  // Lecture automatique pour listen_choice (une fois par index en phase question)
  useEffect(() => {
    if (phase === 'question' && currentItem && currentItem.cardData.format === 'listen_choice') {
      handlePlayCurrentAudio();
    }
  }, [sessionState.index, phase, currentItem, handlePlayCurrentAudio]);

  // Évaluation et soumission d'une réponse
  const handleAnswerSubmit = (quality: number, optIndex?: number, saysTrue?: boolean) => {
    if (isBusyRef.current || phase !== 'question' || !currentItem) return;
    isBusyRef.current = true;

    const { state: nextState, firstAttempt } = submitAnswer(
      sessionState,
      sessionState.index,
      quality
    );

    pendingStateRef.current = nextState;
    setCurrentFirstAttempt(firstAttempt);

    // Écriture IMMÉDIATE par carte dans le store au premier passage
    if (firstAttempt) {
      applyCardReview(firstAttempt.after, firstAttempt.wasNew, sessionState.todayKey);
    }

    const correct = quality >= 3;
    setIsCorrect(correct);
    if (optIndex !== undefined) setSelectedOptionIndex(optIndex);
    if (saysTrue !== undefined) setUserSaysTrue(saysTrue);
    setPhase('feedback');
  };

  // Traitement du bouton Continuer
  const handleContinue = () => {
    stop();
    if (pendingStateRef.current) {
      setSessionState(pendingStateRef.current);
      pendingStateRef.current = null;
    }
    setPhase('question');
    setSelectedOptionIndex(undefined);
    setUserSaysTrue(undefined);
    setIsCorrect(undefined);
    setCurrentFirstAttempt(undefined);
    isBusyRef.current = false;
  };

  // 1. Écran terminé (Résumé final)
  if (sessionState.isCompleted) {
    const summary = computeSessionSummary(sessionState);
    const xpEarned = computeSessionXp(summary);
    return (
      <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
        <ReviewSummaryView
          summary={summary}
          xpEarned={xpEarned}
          onFinish={() => {
            stop();
            router.replace('/(tabs)/review');
          }}
        />
      </SafeAreaView>
    );
  }

  // 2. Écran sans cartes
  if (!currentItem) {
    return (
      <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
        <View style={s.emptyContainer}>
          <Text style={s.emptyTitle}>{t('review_v2.session.empty_title')}</Text>
          <TouchableOpacity
            style={s.backBtn}
            onPress={() => {
              stop();
              router.replace('/(tabs)/review');
            }}
          >
            <Text style={s.backBtnTxt}>{t('review_v2.session.summary_finish')}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const cardData = currentItem.cardData;
  const format = cardData.format;

  const dotsCount = getProgressDots(
    currentFirstAttempt?.after.repetitions ?? (sessionState.startStates[currentItem.cardId]?.repetitions ?? 0)
  );

  const hasRetryScheduled = (pendingStateRef.current?.items.length ?? 0) > sessionState.items.length;

  return (
    <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
      {/* En-tête avec progression */}
      <ReviewSessionHeader
        currentIndex={sessionState.index}
        totalItems={sessionState.items.length}
        onClose={handleQuitConfirmation}
      />

      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.container} showsVerticalScrollIndicator={false}>
        {/* Format interactif */}
        {(format === 'emoji_choice' || format === 'listen_choice') && cardData.options ? (
          <EmojiQcmCard
            cardData={cardData}
            selectedOptionIndex={selectedOptionIndex}
            isCorrect={isCorrect}
            disabled={phase === 'feedback'}
            onSelectOption={(idx) => {
              const correct = evaluateChoice(cardData, idx);
              handleAnswerSubmit(correct ? CORRECT_AUTO : FAUX_AUTO, idx, undefined);
            }}
            onPlayAudio={handlePlayCurrentAudio}
            isPlayingAudio={isPlaying}
          />
        ) : format === 'true_false' && cardData.isTrue !== undefined ? (
          <TrueFalseCard
            cardData={cardData}
            userSaysTrue={userSaysTrue}
            isCorrect={isCorrect}
            disabled={phase === 'feedback'}
            onAnswer={(saysTrue) => {
              const correct = evaluateTrueFalse(cardData, saysTrue);
              handleAnswerSubmit(correct ? CORRECT_AUTO : FAUX_AUTO, undefined, saysTrue);
            }}
            onPlayAudio={handlePlayCurrentAudio}
            isPlayingAudio={isPlaying}
          />
        ) : (
          <FlipCardSelfEval
            cardData={cardData}
            disabled={phase === 'feedback'}
            onEval={(quality) => {
              handleAnswerSubmit(quality, undefined, undefined);
            }}
            onPlayAudio={handlePlayCurrentAudio}
            isPlayingAudio={isPlaying}
          />
        )}
      </ScrollView>

      {/* Bandeau de feedback placé dans le flux sous le ScrollView */}
      {phase === 'feedback' && (
        <View style={[
          s.feedbackBar,
          isCorrect ? s.feedbackSuccess : s.feedbackError,
          { paddingBottom: Math.max(insets.bottom, SPACING.md) + SPACING.sm }
        ]}>
          <View style={s.feedbackContent}>
            {isCorrect ? (
              <View style={s.feedbackHeaderRow}>
                <Text style={s.feedbackTitleTxt}>
                  {currentItem.isRetry
                    ? t('review_v2.session.feedback_retry_correct')
                    : t('review_v2.session.feedback_correct')}
                </Text>

                {/* Trois points de progression si premier passage */}
                {!currentItem.isRetry && (
                  <View style={s.dotsRow}>
                    {[1, 2, 3].map((dotIndex) => (
                      <View
                        key={dotIndex}
                        style={[
                          s.dot,
                          dotIndex <= dotsCount ? s.dotFilled : s.dotEmpty
                        ]}
                      />
                    ))}
                  </View>
                )}
              </View>
            ) : (
              <View style={s.feedbackErrorWrap}>
                <Text style={s.feedbackTitleTxt}>
                  {t('review_v2.session.feedback_correct_answer', { text: cardData.back })}
                </Text>
                <Text style={s.feedbackSubTxt}>
                  {hasRetryScheduled
                    ? t('review_v2.session.feedback_wrong')
                    : t('review_v2.session.feedback_wrong_final')}
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={s.continueBtn}
              onPress={handleContinue}
              activeOpacity={0.8}
            >
              <Text style={s.continueBtnTxt}>{t('review_v2.session.continue_btn')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    gap: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  backBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: BORDER_RADIUS.md,
  },
  backBtnTxt: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
  feedbackBar: {
    padding: SPACING.lg,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  feedbackSuccess: {
    backgroundColor: COLORS.successLight,
    borderTopWidth: 2,
    borderColor: COLORS.success,
  },
  feedbackError: {
    backgroundColor: COLORS.errorLight,
    borderTopWidth: 2,
    borderColor: COLORS.error,
  },
  feedbackContent: {
    gap: 12,
  },
  feedbackHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  feedbackErrorWrap: {
    gap: 4,
  },
  feedbackTitleTxt: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  feedbackSubTxt: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  dotFilled: {
    backgroundColor: COLORS.success,
  },
  dotEmpty: {
    backgroundColor: '#D1D5DB',
  },
  continueBtn: {
    height: 52,
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueBtnTxt: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '800',
  },
});
