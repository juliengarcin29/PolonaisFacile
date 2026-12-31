// ============================================================
// src/components/review/TrueFalseCard.tsx
// Carte format Vrai / Faux (2 boutons Vrai/Faux)
// ============================================================

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, SPACING, BORDER_RADIUS } from '@/constants';
import type { ReviewCardData } from '@/utils/reviewCardGenerator';

interface TrueFalseCardProps {
  cardData: ReviewCardData;
  userSaysTrue?: boolean;
  isCorrect?: boolean;
  disabled: boolean;
  onAnswer: (userSaysTrue: boolean) => void;
}

export function TrueFalseCard({
  cardData,
  userSaysTrue,
  isCorrect,
  disabled,
  onAnswer,
}: TrueFalseCardProps) {
  const { t } = useTranslation();

  return (
    <View style={s.cardContainer}>
      {/* Mot + Traduction proposée */}
      <View style={s.promptBox}>
        <Text style={s.emojiTxt}>{cardData.emoji || '📖'}</Text>
        <Text style={s.frontTxt}>{cardData.front}</Text>
        {cardData.phonetic ? (
          <Text style={s.phoneticTxt}>[{cardData.phonetic}]</Text>
        ) : null}

        <View style={s.divider} />

        <Text style={s.shownLabelTxt}>{t('review_v2.session.is_this_translation')}</Text>
        <Text style={s.shownBackTxt}>« {cardData.shownBack} »</Text>
      </View>

      {/* Deux boutons Vrai / Faux */}
      <View style={s.buttonsRow}>
        {/* Bouton VRAI */}
        <TouchableOpacity
          style={[
            s.tfBtn,
            s.trueBtn,
            userSaysTrue === true && (isCorrect ? s.btnCorrect : s.btnWrong),
          ]}
          onPress={() => onAnswer(true)}
          disabled={disabled}
          activeOpacity={0.7}
        >
          <Text style={[s.tfBtnTxt, { color: COLORS.success }]}>
            ✓ {t('review_v2.session.true_btn')}
          </Text>
        </TouchableOpacity>

        {/* Bouton FAUX */}
        <TouchableOpacity
          style={[
            s.tfBtn,
            s.falseBtn,
            userSaysTrue === false && (isCorrect ? s.btnCorrect : s.btnWrong),
          ]}
          onPress={() => onAnswer(false)}
          disabled={disabled}
          activeOpacity={0.7}
        >
          <Text style={[s.tfBtnTxt, { color: COLORS.error }]}>
            ✕ {t('review_v2.session.false_btn')}
          </Text>
        </TouchableOpacity>
      </View>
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
    gap: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  emojiTxt: {
    fontSize: 48,
  },
  frontTxt: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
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
  shownLabelTxt: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  shownBackTxt: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  tfBtn: {
    flex: 1,
    minHeight: 56,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
  },
  trueBtn: {
    borderColor: COLORS.success,
    backgroundColor: COLORS.successLight,
  },
  falseBtn: {
    borderColor: COLORS.error,
    backgroundColor: COLORS.errorLight,
  },
  tfBtnTxt: {
    fontSize: 18,
    fontWeight: '800',
  },
  btnCorrect: {
    borderWidth: 3,
  },
  btnWrong: {
    borderWidth: 3,
  },
});
