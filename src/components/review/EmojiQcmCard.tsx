// ============================================================
// src/components/review/EmojiQcmCard.tsx
// Carte format QCM (3 choix de traduction)
// ============================================================

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '@/constants';
import type { ReviewCardData } from '@/utils/reviewCardGenerator';

interface EmojiQcmCardProps {
  cardData: ReviewCardData;
  selectedOptionIndex?: number;
  isCorrect?: boolean;
  disabled: boolean;
  onSelectOption: (index: number) => void;
}

export function EmojiQcmCard({
  cardData,
  selectedOptionIndex,
  isCorrect,
  disabled,
  onSelectOption,
}: EmojiQcmCardProps) {
  const options = cardData.options || [];

  return (
    <View style={s.cardContainer}>
      {/* Question / Prompt */}
      <View style={s.promptBox}>
        <Text style={s.emojiTxt}>{cardData.emoji || '📖'}</Text>
        <Text style={s.frontTxt}>{cardData.front}</Text>
        {cardData.phonetic ? (
          <Text style={s.phoneticTxt}>[{cardData.phonetic}]</Text>
        ) : null}
      </View>

      {/* Options */}
      <View style={s.optionsList}>
        {options.map((option, idx) => {
          const isSelected = selectedOptionIndex === idx;
          const isTargetCorrect = idx === cardData.correctIndex;

          let btnBg: string = COLORS.surface;
          let btnBorder: string = '#E5E7EB';
          let txtColor: string = COLORS.textPrimary;

          if (selectedOptionIndex !== undefined) {
            if (isTargetCorrect) {
              btnBg = COLORS.successLight;
              btnBorder = COLORS.success;
              txtColor = COLORS.success;
            } else if (isSelected && !isCorrect) {
              btnBg = COLORS.errorLight;
              btnBorder = COLORS.error;
              txtColor = COLORS.error;
            }
          }

          return (
            <TouchableOpacity
              key={option.id + '_' + idx}
              style={[s.optionBtn, { backgroundColor: btnBg, borderColor: btnBorder }]}
              onPress={() => onSelectOption(idx)}
              disabled={disabled}
              activeOpacity={0.7}
            >
              <Text style={[s.optionTxt, { color: txtColor }]}>{option.text}</Text>
            </TouchableOpacity>
          );
        })}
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
    gap: 8,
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
  optionsList: {
    gap: 12,
  },
  optionBtn: {
    minHeight: 56,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 2,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionTxt: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
});
