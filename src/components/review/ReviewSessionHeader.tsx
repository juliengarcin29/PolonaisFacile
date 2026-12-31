// ============================================================
// src/components/review/ReviewSessionHeader.tsx
// En-tête de session : Croix de fermeture + Barre de progression
// ============================================================

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '@/constants';

interface ReviewSessionHeaderProps {
  currentIndex: number;
  totalItems: number;
  onClose: () => void;
}

export function ReviewSessionHeader({
  currentIndex,
  totalItems,
  onClose,
}: ReviewSessionHeaderProps) {
  const currentNum = Math.min(currentIndex + 1, totalItems);
  const percentage = totalItems > 0 ? Math.round((currentNum / totalItems) * 100) : 0;

  return (
    <View style={s.headerRow}>
      <TouchableOpacity style={s.closeBtn} onPress={onClose} activeOpacity={0.7}>
        <Text style={s.closeTxt}>✕</Text>
      </TouchableOpacity>

      <View style={s.progressWrap}>
        <View style={s.track}>
          <View style={[s.fill, { width: `${percentage}%` }]} />
        </View>
        <Text style={s.counterTxt}>{currentNum} / {totalItems}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: 12,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeTxt: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  progressWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  track: {
    flex: 1,
    height: 10,
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: BORDER_RADIUS.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.full,
  },
  counterTxt: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    minWidth: 42,
    textAlign: 'right',
  },
});
