// ============================================================
// app/module/[id].tsx
// Vue détaillée d'un module — leçons + progression
// ============================================================

import { useState, useEffect, useMemo } from 'react';
import {
  ScrollView, View, Text, StyleSheet, TouchableOpacity,
  ActivityIndicator, Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useUserStore } from '@/store/userStore';
import { contentService } from '@/services/firebase/contentService';
import { usePremiumGate } from '@/hooks/usePremiumGate';
import { COLORS, SPACING, BORDER_RADIUS, GAMIFICATION } from '@/constants';
import { MODULE_DICTATION_ENABLED } from '@/config/appConfig';
import { useContentLang } from '@/hooks/useContentLang';
import { getChapterSteps } from '@/utils/chapterSteps';
import { getModuleDialogue } from '@/content/dialogues/moduleDialogues';
import type { Module, Lesson } from '@/types';

export default function ModuleScreen() {
  const { t } = useTranslation();
  const lang = useContentLang();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useUserStore();
  const { isPremium } = usePremiumGate();
  const [module, setModule] = useState<Module | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      contentService.getModuleById(id),
      contentService.getLessonsForModule(id)
    ]).then(([mod, ls]) => {
      setModule(mod);
      setLessons(ls);
      setIsLoading(false);
    });
  }, [id]);

  const completedIds = user?.progress.completedLessons ?? [];
  const chapterStepsResult = useMemo(() => {
    return getChapterSteps(id, completedIds, lang);
  }, [id, completedIds, lang]);

  const { steps, regularCount, regularCompletedCount, progressPercent, chapterStatus: rawStatus } = chapterStepsResult;

  const chapterStatusText = useMemo(() => {
    if (rawStatus === 'chapter_done') return t('module_screen.status_chapter_completed');
    if (rawStatus === 'dialogue_todo') return t('module_screen.status_dialogue_todo');
    if (rawStatus === 'dictation_todo') return t('module_screen.status_dictation_todo');
    return '';
  }, [rawStatus, t]);

  const dictationStep = steps.find(s => s.kind === 'dictation');
  const dialogueStep = steps.find(s => s.kind === 'dialogue');

  const devDialogue = useMemo(() => {
    if (!__DEV__ || !id) return null;
    return getModuleDialogue(id, lang);
  }, [id, lang]);

  const dictationCountText = dictationStep
    ? ` · ${t('module_screen.dictation_completed_count', { done: dictationStep.state === 'done' ? 1 : 0 })}`
    : '';

  const dialogueCountText = dialogueStep
    ? ` · ${t('module_screen.dialogue_completed_count', { done: dialogueStep.state === 'done' ? 1 : 0 })}`
    : '';

  if (isLoading) {
    return (
      <SafeAreaView style={m.safe}>
        <ActivityIndicator color={COLORS.primary} style={{ flex: 1 }} />
      </SafeAreaView>
    );
  }

  return (
    <View style={m.safe}>
      <View style={[m.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={m.backBtn}>
          <Text style={m.backTxt}>{t('module_screen.back')}</Text>
        </TouchableOpacity>
        <Text style={m.headerTitle}>{t((`modules.${id}`) as any, { defaultValue: module?.title ?? 'Module' })}</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
        {/* Info module */}
        <View style={m.moduleInfo}>
          <View style={m.progressWrap}>
            <Text style={m.progressLabel}>{t('module_screen.progress_label', { progress: progressPercent })}</Text>
            <View style={m.progressTrack}>
              <View style={[m.progressFill, { width: `${progressPercent}%` }]} />
            </View>
            <Text style={m.progressSub}>
              {t('module_screen.regular_lessons_completed', { done: regularCompletedCount, total: regularCount })}
              {dictationCountText}
              {dialogueCountText}
              {!!chapterStatusText && ` · ${chapterStatusText}`}
            </Text>
          </View>
        </View>

        {__DEV__ && !!devDialogue && (
          <TouchableOpacity
            style={m.devTestBtn}
            onPress={() => router.push({
              pathname: '/module-dialogue/[id]',
              params: { id: devDialogue.id, test: '1' },
            })}
          >
            <Text style={m.devTestBtnTxt}>
              🧪 Tester le dialogue ({devDialogue.id})
            </Text>
          </TouchableOpacity>
        )}

        {/* Liste des leçons */}
        <View style={m.lessonsList}>
          {steps.map((step, idx) => {
            const isCompleted = step.state === 'done';
            const isNext = step.state === 'available';
            const isLocked = step.kind === 'lesson'
              ? (step.isPremium && !isPremium)
              : step.state === 'locked';

            return (
              <TouchableOpacity
                key={step.id}
                style={[
                  m.lessonRow,
                  isCompleted && m.lessonRowCompleted,
                  isNext && m.lessonRowNext,
                  isLocked && step.state === 'locked' && m.lessonRowLocked,
                ]}
                onPress={() => {
                  if (step.kind === 'lesson' && step.isPremium && !isPremium) {
                    router.push('/paywall?reason=lesson');
                  } else if (step.kind === 'dictation' && step.state === 'locked') {
                    Alert.alert(
                      t('module_screen.dictation_locked_title'),
                      t('module_screen.dictation_locked_desc')
                    );
                  } else if (step.kind === 'dialogue' && step.state === 'locked') {
                    Alert.alert(
                      t('module_screen.dialogue_locked_title'),
                      t('module_screen.dialogue_locked_desc')
                    );
                  } else {
                    router.push(step.route as any);
                  }
                }}
                activeOpacity={0.8}
              >
                <View style={[m.lessonNum, isCompleted && m.lessonNumCompleted]}>
                  <Text style={[m.lessonNumTxt, isCompleted && m.lessonNumTxtCompleted]}>
                    {isCompleted ? '✓' : step.kind === 'dialogue' ? '💬' : step.kind === 'dictation' ? '🎧' : String(idx + 1)}
                  </Text>
                </View>
                <View style={m.lessonBody}>
                  <Text style={[m.lessonTitle, isLocked && { opacity: 0.5 }]}>
                    {step.title}
                  </Text>
                  <Text style={m.lessonMeta}>
                    {step.kind === 'dictation'
                      ? t('module_screen.dictation_subtitle', { count: Number(step.subtitle) })
                      : step.kind === 'dialogue'
                      ? t('module_screen.dialogue_subtitle')
                      : `⏱ ${step.estimatedMinutes} min · ⭐ ${GAMIFICATION.XP_PER_LESSON}-${GAMIFICATION.XP_PER_LESSON + GAMIFICATION.XP_PER_PERFECT} XP · ${step.difficulty}`}
                  </Text>
                </View>
                {isLocked
                  ? <Text style={m.lockIcon}>🔒</Text>
                  : isNext
                  ? <View style={m.nextBadge}><Text style={m.nextBadgeTxt}>{t('module_screen.next_badge')}</Text></View>
                  : <Text style={m.arrowIcon}>›</Text>
                }
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}


const m = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1, borderBottomColor: COLORS.surfaceAlt,
  },
  backBtn: { paddingVertical: 8 },
  backTxt: { fontSize: 15, color: COLORS.primary, fontWeight: '600' },
  headerTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  moduleInfo: {
    backgroundColor: COLORS.white, margin: SPACING.lg,
    borderRadius: BORDER_RADIUS.xl, padding: SPACING.lg,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  progressWrap: { gap: 6 },
  progressLabel: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  progressTrack: {
    height: 8, backgroundColor: COLORS.surfaceAlt,
    borderRadius: BORDER_RADIUS.full, overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.full },
  progressSub: { fontSize: 11, color: COLORS.textMuted },
  devTestBtn: {
    backgroundColor: '#8B5CF6', padding: 12, borderRadius: 10,
    alignItems: 'center', marginHorizontal: SPACING.lg, marginBottom: 12,
  },
  devTestBtnTxt: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  lessonsList: { paddingHorizontal: SPACING.lg, gap: 10 },
  lessonRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: COLORS.white, borderRadius: BORDER_RADIUS.xl, padding: SPACING.md,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
    borderWidth: 1.5, borderColor: 'transparent',
  },
  lessonRowCompleted: { borderColor: COLORS.success },
  lessonRowNext: { borderColor: COLORS.primary, shadowColor: COLORS.primary, shadowOpacity: 0.15 },
  lessonRowLocked: { opacity: 0.65 },
  lessonNum: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: COLORS.surfaceAlt, borderWidth: 2, borderColor: '#E5E7EB',
    alignItems: 'center', justifyContent: 'center',
  },
  lessonNumCompleted: { backgroundColor: COLORS.success, borderColor: COLORS.success },
  lessonNumTxt: { fontSize: 13, fontWeight: '800', color: COLORS.textMuted },
  lessonNumTxtCompleted: { color: COLORS.white },
  lessonBody: { flex: 1 },
  lessonTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  lessonMeta: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  lockIcon: { fontSize: 18, opacity: 0.5 },
  arrowIcon: { fontSize: 22, color: COLORS.textMuted },
  nextBadge: {
    backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  nextBadgeTxt: { fontSize: 10, fontWeight: '800', color: COLORS.white },
});
