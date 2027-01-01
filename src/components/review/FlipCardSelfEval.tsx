// ============================================================
// src/components/review/FlipCardSelfEval.tsx
// Carte format Flip (Face avant / Réponse / Auto-évaluation 3 choix)
// ============================================================

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, SPACING, BORDER_RADIUS } from '@/constants';
import { PAS_SU, PRESQUE, SU } from '@/utils/srsEngine';
import type { ReviewCardData } from '@/utils/reviewCardGenerator';

interface FlipCardSelfEvalProps {
  cardData: ReviewCardData;
  disabled: boolean;
  onEval: (quality: number) => void;
  onPlayAudio?: () => void;
  isPlayingAudio?: boolean;
}

export function FlipCardSelfEval({
  cardData,
  disabled,
  onEval,
  onPlayAudio,
  isPlayingAudio,
}: FlipCardSelfEvalProps) {
  const { t } = useTranslation();
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <View style={s.cardContainer}>
      {/* Recto / Verso */}
      <View style={s.promptBox}>
        <Text style={s.emojiTxt}>{cardData.emoji || '📖'}</Text>

        <View style={s.frontRow}>
          <Text style={s.frontTxt}>{cardData.front}</Text>
          {onPlayAudio && (
            <TouchableOpacity
              style={[s.audioBtn, isPlayingAudio && s.audioActiveBtn]}
              onPress={onPlayAudio}
              activeOpacity={0.7}
            >
              <Text style={{ fontSize: 18 }}>🔊</Text>
            </TouchableOpacity>
          )}
        </View>

        {cardData.phonetic ? (
          <Text style={s.phoneticTxt}>[{cardData.phonetic}]</Text>
        ) : null}

        {isFlipped ? (
          <>
            <View style={s.divider} />
            <Text style={s.backTxt}>{cardData.back}</Text>
          </>
        ) : (
          <TouchableOpacity
            style={s.showBtn}
            onPress={() => setIsFlipped(true)}
            activeOpacity={0.8}
          >
            <Text style={s.showBtnTxt}>{t('review_v2.session.show_answer')}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* 3 Boutons d'auto-évaluation (visibles après retournement) */}
      {isFlipped && (
        <View style={s.evalRow}>
          <TouchableOpacity
            style={[s.evalBtn, { borderColor: COLORS.error, backgroundColor: COLORS.errorLight }]}
            onPress={() => onEval(PAS_SU)}
            disabled={disabled}
            activeOpacity={0.7}
          >
            <Text style={[s.evalBtnTxt, { color: COLORS.error }]}>
              {t('review_v2.session.eval_failed')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[s.evalBtn, { borderColor: COLORS.warning, backgroundColor: COLORS.warningLight }]}
            onPress={() => onEval(PRESQUE)}
            disabled={disabled}
            activeOpacity={0.7}
          >
            <Text style={[s.evalBtnTxt, { color: COLORS.warning }]}>
              {t('review_v2.session.eval_almost')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[s.evalBtn, { borderColor: COLORS.success, backgroundColor: COLORS.successLight }]}
            onPress={() => onEval(SU)}
            disabled={disabled}
            activeOpacity={0.7}
          >
            <Text style={[s.evalBtnTxt, { color: COLORS.success }]}>
              {t('review_v2.session.eval_success')}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  cardContainer: {
    gap: 20,
  },
  promptBox: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    minHeight: 200,
    justifyContent: 'center',
  },
  emojiTxt: {
    fontSize: 48,
  },
  frontRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  frontTxt: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  audioBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  audioActiveBtn: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight + '22',
  },
  phoneticTxt: {
    fontSize: 14,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    width: '100%',
    marginVertical: 4,
  },
  backTxt: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  showBtn: {
    backgroundColor: COLORS.surfaceAlt,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: BORDER_RADIUS.md,
    marginTop: 6,
  },
  showBtnTxt: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  evalRow: {
    flexDirection: 'row',
    gap: 10,
  },
  evalBtn: {
    flex: 1,
    minHeight: 56,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  evalBtnTxt: {
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'center',
  },
});
