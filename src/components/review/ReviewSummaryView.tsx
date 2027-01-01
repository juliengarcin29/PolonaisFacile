// ============================================================
// src/components/review/ReviewSummaryView.tsx
// Vue de résumé de fin de session de révision
// ============================================================

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, SPACING, BORDER_RADIUS } from '@/constants';
import type { SessionSummary } from '@/utils/reviewSession';

interface ReviewSummaryViewProps {
  summary: SessionSummary;
  onFinish: () => void;
  xpEarned?: number;
}

export function ReviewSummaryView({ summary, onFinish, xpEarned }: ReviewSummaryViewProps) {
  const { t } = useTranslation();

  return (
    <ScrollView contentContainerStyle={s.container} showsVerticalScrollIndicator={false}>
      {/* Badge/Icone de succès */}
      <View style={s.topBox}>
        <Text style={s.topEmoji}>🏆</Text>
        <Text style={s.titleTxt}>{t('review_v2.session.summary_title')}</Text>
        <Text style={s.msgTxt}>{t('review_v2.session.summary_msg')}</Text>
      </View>

      {/* Cartes de statistiques */}
      <View style={s.statsCard}>
        {xpEarned !== undefined && xpEarned > 0 && (
          <View style={s.statRow}>
            <Text style={s.statIcon}>⭐</Text>
            <Text style={[s.statTxt, { color: COLORS.xpGold, fontWeight: '800' }]}>
              {t('review_v2.session.summary_xp', { count: xpEarned })}
            </Text>
          </View>
        )}

        <View style={s.statRow}>
          <Text style={s.statIcon}>📋</Text>
          <Text style={s.statTxt}>
            {t('review_v2.session.summary_reviewed', { count: summary.reviewedCount })}
          </Text>
        </View>

        {summary.newIntroducedCount > 0 && (
          <View style={s.statRow}>
            <Text style={s.statIcon}>🆕</Text>
            <Text style={s.statTxt}>
              {t('review_v2.session.summary_new', { count: summary.newIntroducedCount })}
            </Text>
          </View>
        )}

        {summary.newlyLearnedCount > 0 && (
          <View style={s.statRow}>
            <Text style={s.statIcon}>🎉</Text>
            <Text style={[s.statTxt, { color: COLORS.success, fontWeight: '800' }]}>
              {t('review_v2.session.summary_learned', { count: summary.newlyLearnedCount })}
            </Text>
          </View>
        )}
      </View>

      {/* Bouton Terminer */}
      <TouchableOpacity style={s.finishBtn} onPress={onFinish} activeOpacity={0.8}>
        <Text style={s.finishBtnTxt}>{t('review_v2.session.summary_finish')}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: {
    padding: SPACING.xl,
    gap: 24,
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 1,
  },
  topBox: {
    alignItems: 'center',
    gap: 10,
  },
  topEmoji: {
    fontSize: 56,
  },
  titleTxt: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  msgTxt: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  statsCard: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    gap: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statIcon: {
    fontSize: 22,
  },
  statTxt: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  finishBtn: {
    width: '100%',
    minHeight: 56,
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  finishBtnTxt: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '800',
  },
});
