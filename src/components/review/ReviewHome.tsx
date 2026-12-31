// ============================================================
// src/components/review/ReviewHome.tsx
// Composant d'accueil Réviser v2 (vue d'ensemble & statistiques)
// ============================================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  ScrollView, View, Text, TouchableOpacity, StyleSheet, AppState
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { COLORS, SPACING, BORDER_RADIUS } from '@/constants';
import { useUserStore } from '@/store/userStore';
import { toDateKey } from '@/utils/activityUtils';
import { getReviewOverview } from '@/utils/srsOverview';
import { getNewIntroducedToday } from '@/utils/reviewSession';

export function ReviewHome() {
  const { t } = useTranslation();
  const { user } = useUserStore();
  const [todayKey, setTodayKey] = useState(() => toDateKey());

  const refreshTodayKey = useCallback(() => {
    setTodayKey(toDateKey());
  }, []);

  // Rafraîchir au focus de l'écran
  useFocusEffect(
    useCallback(() => {
      refreshTodayKey();
    }, [refreshTodayKey])
  );

  // Rafraîchir quand l'application repasse au premier plan
  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        refreshTodayKey();
      }
    });
    return () => sub.remove();
  }, [refreshTodayKey]);

  const newIntroducedToday = getNewIntroducedToday(user?.activityLog, todayKey);
  const overview = getReviewOverview(user?.progress?.srsCards, todayKey, newIntroducedToday);
  const learnedPercentage = overview.totalCards > 0
    ? Math.round((overview.learnedCount / overview.totalCards) * 100)
    : 0;

  return (
    <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={s.container} showsVerticalScrollIndicator={false}>
        {/* En-tête : Titre */}
        <View style={s.header}>
          <Text style={s.title}>{t('review_v2.title')}</Text>
        </View>

        {/* Grande carte principale (Rouge marque) */}
        <View style={s.mainCard}>
          {overview.totalCards === 0 ? (
            <View style={s.mainCardContent}>
              <Text style={s.mainEmoji}>📖</Text>
              <Text style={s.mainMsgTxt}>{t('review_v2.no_cards_msg')}</Text>
            </View>
          ) : overview.isUpToDate ? (
            <View style={s.mainCardContent}>
              <Text style={s.mainEmoji}>✅</Text>
              <Text style={s.mainTitleNum}>{t('review_v2.up_to_date')}</Text>
            </View>
          ) : (
            <View style={s.mainCardContent}>
              <Text style={s.mainEmoji}>📖</Text>
              <Text style={s.mainBigNum}>{overview.sessionCards}</Text>
              <Text style={s.mainLabelTxt}>{t('review_v2.next_session_label')}</Text>
              {overview.sessionCards > 0 && (
                <Text style={s.mainDetailTxt}>
                  {t('review_v2.session_detail', { due: overview.sessionDue, new: overview.sessionNew })}
                </Text>
              )}
            </View>
          )}
        </View>

        {/* Bouton "Commencer la révision" visible si la session a des cartes et n'est pas à jour */}
        {!overview.isUpToDate && overview.sessionCards > 0 && (
          <TouchableOpacity
            style={s.startBtn}
            onPress={() => router.push('/review/session')}
            activeOpacity={0.8}
          >
            <Text style={s.startBtnTxt}>{t('review_v2.session.start_btn')}</Text>
          </TouchableOpacity>
        )}

        {/* Ligne d'attente sous la carte rouge si nouvelles cartes en attente */}
        {overview.newWaiting > 0 && (
          <Text style={s.waitingTxt}>
            {t('review_v2.new_waiting', { count: overview.newWaiting })}
          </Text>
        )}

        {/* Bouton "Aller aux leçons" uniquement si aucune carte */}
        {overview.totalCards === 0 && (
          <TouchableOpacity
            style={s.learnBtn}
            onPress={() => router.push('/(tabs)/learn')}
            activeOpacity={0.8}
          >
            <Text style={s.learnBtnTxt}>{t('review_v2.btn_go_lessons')}</Text>
          </TouchableOpacity>
        )}

        {/* Trois tuiles blanches avec bordure supérieure colorée */}
        <View style={s.statsRow}>
          <View style={[s.statBox, { borderTopColor: COLORS.info }]}>
            <Text style={s.statEmoji}>🆕</Text>
            <Text style={[s.statValue, { color: COLORS.info }]}>{overview.newTotal}</Text>
            <Text style={s.statLabel}>{t('review_v2.new_count')}</Text>
          </View>

          <View style={[s.statBox, { borderTopColor: COLORS.warning }]}>
            <Text style={s.statEmoji}>🔄</Text>
            <Text style={[s.statValue, { color: COLORS.warning }]}>{overview.inProgressCount}</Text>
            <Text style={s.statLabel}>{t('review_v2.in_progress_count')}</Text>
          </View>

          <View style={[s.statBox, { borderTopColor: COLORS.success }]}>
            <Text style={s.statEmoji}>✅</Text>
            <Text style={[s.statValue, { color: COLORS.success }]}>{overview.learnedCount}</Text>
            <Text style={s.statLabel}>{t('review_v2.learned_count')}</Text>
          </View>
        </View>

        {/* Barre de progression si totalCards > 0 */}
        {overview.totalCards > 0 && (
          <View style={s.progressCard}>
            <Text style={s.progressLabelTxt}>
              {t('review_v2.progress_label', { learned: overview.learnedCount, total: overview.totalCards })}
            </Text>
            <View style={s.progressTrack}>
              <View style={[s.progressFill, { width: `${learnedPercentage}%` }]} />
            </View>
            <Text style={s.hintTxt}>{t('review_v2.learned_hint')}</Text>
          </View>
        )}
      </ScrollView>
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
    gap: 16,
  },
  header: {
    marginBottom: SPACING.xs,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  mainCard: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 180,
  },
  mainCardContent: {
    alignItems: 'center',
    gap: 8,
  },
  mainEmoji: {
    fontSize: 48,
  },
  mainBigNum: {
    fontSize: 56,
    fontWeight: '900',
    color: COLORS.white,
    lineHeight: 64,
  },
  mainTitleNum: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.white,
    textAlign: 'center',
  },
  mainLabelTxt: {
    fontSize: 15,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
  },
  mainDetailTxt: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
  },
  mainMsgTxt: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.white,
    textAlign: 'center',
    lineHeight: 22,
  },
  waitingTxt: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
    textAlign: 'center',
  },
  learnBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: 14,
    paddingHorizontal: SPACING.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  learnBtnTxt: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
  startBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: 14,
    paddingHorizontal: SPACING.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startBtnTxt: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '800',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    gap: 4,
    borderTopWidth: 3,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  statEmoji: {
    fontSize: 20,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '900',
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
    textAlign: 'center',
  },
  progressCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    gap: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  progressLabelTxt: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  progressTrack: {
    height: 10,
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: BORDER_RADIUS.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.success,
    borderRadius: BORDER_RADIUS.full,
  },
  hintTxt: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
});
