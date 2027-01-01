// ============================================================
// src/components/review/EmojiQcmCard.tsx
// Carte format QCM (3 choix de traduction / listen_choice)
// ============================================================

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, SPACING, BORDER_RADIUS } from '@/constants';
import type { ReviewCardData } from '@/utils/reviewCardGenerator';

interface EmojiQcmCardProps {
  cardData: ReviewCardData;
  selectedOptionIndex?: number;
  isCorrect?: boolean;
  disabled: boolean;
  onSelectOption: (index: number) => void;
  onPlayAudio?: () => void;
  isPlayingAudio?: boolean;
}

export function EmojiQcmCard({
  cardData,
  selectedOptionIndex,
  isCorrect,
  disabled,
  onSelectOption,
  onPlayAudio,
  isPlayingAudio,
}: EmojiQcmCardProps) {
  const { t } = useTranslation();
  const options = cardData.options || [];
  const isListenChoice = cardData.format === 'listen_choice';
  const inFeedback = selectedOptionIndex !== undefined;

  return (
    <View style={s.cardContainer}>
      {/* Question / Prompt */}
      <View style={s.promptBox}>
        <Text style={s.emojiTxt}>{cardData.emoji || '📖'}</Text>

        {isListenChoice && !inFeedback ? (
          /* Pour listen_choice pendant la phase question : masquer le texte et afficher le bouton d'écoute principal */
          <TouchableOpacity
            style={[s.listenPromptBtn, isPlayingAudio && s.audioActiveBtn]}
            onPress={onPlayAudio}
            activeOpacity={0.8}
          >
            <Text style={s.audioIconTxt}>🔊</Text>
            <Text style={s.listenPromptTxt}>{t('review_v2.session.listen_prompt')}</Text>
          </TouchableOpacity>
        ) : (
          /* Pour emoji_choice ou listen_choice révélé en phase feedback */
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
        )}

        {(!isListenChoice || inFeedback) && cardData.phonetic ? (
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
  listenPromptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surfaceAlt,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginTop: 4,
  },
  audioIconTxt: {
    fontSize: 22,
  },
  listenPromptTxt: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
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
