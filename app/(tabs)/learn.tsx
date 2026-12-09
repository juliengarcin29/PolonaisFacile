// ============================================================
// app/(tabs)/learn.tsx
// Onglet Apprendre — modules + contenu Premium enrichi
// ============================================================

import { useState, useMemo, useRef, useEffect } from 'react';
import {
  ScrollView, View, Text, StyleSheet,
  TouchableOpacity, ActivityIndicator, Animated, Easing,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useUserStore } from '@/store/userStore';
import { usePremiumGate } from '@/hooks/usePremiumGate';
import { getLessonsByModule, getAllLessonsWithSynthetic, ALL_LOCAL_LESSONS } from '@/content/lessons';
import { DIALOGUES as DIALOGUE_DATA } from '@/content/dialogues/dialogues';
import { DICTATIONS as DICTATION_DATA } from '@/content/dictations/dictations';
import { COLORS, SPACING, BORDER_RADIUS } from '@/constants';
import { MODULE_DICTATION_ENABLED, SHOW_STANDALONE_DIALOGUES_DICTATIONS } from '@/config/appConfig';
import { getModuleDictationSize } from '@/utils/dictationBuilder';
import { useContentLang } from '@/hooks/useContentLang';
import type { DifficultyLevel } from '@/types';

// ── Types ────────────────────────────────────────────────────
type LearnTab = 'modules' | 'dialogues' | 'dictees';

// ── Configuration des Modules (Metadata) ─────────────────────
const MODULE_METADATA = [
  { id: 'module_1', emoji: '🔤', title: 'Sons du polonais', color: COLORS.primary, free: true },
  { id: 'module_2', emoji: '👋', title: 'Salutations et présentation', color: '#3B82F6', free: true },
  { id: 'module_3', emoji: '❓', title: 'Demander et répondre', color: '#22C55E', free: true },
  { id: 'module_4', emoji: '☕', title: 'Café et restaurant', color: '#F59E0B', free: true },
  { id: 'module_5', emoji: '💬', title: 'Verbes essentiels', color: '#8B5CF6', free: true },
  { id: 'module_6', emoji: '🔢', title: 'Premiers nombres', color: '#06B6D4', free: true },
  { id: 'module_7', emoji: '👨‍👩‍👧', title: 'Famille et relations', color: '#EC4899', free: true },
  { id: 'module_8', emoji: '🍽️', title: 'Nourriture', color: '#10B981', free: true },
  { id: 'module_9', emoji: '💶', title: 'Nombres et argent', color: '#F43F5E', free: true },
  { id: 'module_10', emoji: '🛍️', title: 'Magasins et paiement', color: '#6366F1', free: true },
  { id: 'module_11', emoji: '👗', title: 'Couleurs et vêtements', color: '#84CC16', free: true },
  { id: 'module_12', emoji: '🕐', title: "L'heure", color: '#14B8A6', free: true },
  { id: 'module_13', emoji: '📅', title: 'Jours et mois', color: '#A855F7', free: true },
  { id: 'module_14', emoji: '🚌', title: 'Ville et transports', color: '#EAB308', free: true },
  { id: 'module_15', emoji: '🏠', title: 'Logement et maison', color: '#F97316', free: true },
  { id: 'module_16', emoji: '💼', title: 'Travail et quotidien', color: '#0EA5E9', free: true },
  { id: 'module_17', emoji: '📱', title: 'Téléphone et démarches', color: '#D946EF', free: true },
  { id: 'module_18', emoji: '🏥', title: 'Santé et urgences', color: '#EF4444', free: true },
  { id: 'module_19', emoji: '🌤️', title: 'Météo, saisons et voyages', color: '#3B82F6', free: true },
  { id: 'module_20', emoji: '🚀', title: 'Début A2', color: '#8B5CF6', free: true },
];

// ── Dialogues ────────────────────────────────────────────────
const DIALOGUES = [
  { id: 'dialogue_01', emoji: '🤝', title: 'Première rencontre', difficulty: 'A1', duration: '3 min', free: true },
  { id: 'dialogue_02', emoji: '🍽️', title: 'Au restaurant', difficulty: 'A1', duration: '4 min', free: true },
  { id: 'dialogue_03', emoji: '🚌', title: 'Dans le bus', difficulty: 'A2', duration: '4 min', free: false },
  { id: 'dialogue_04', emoji: '🏨', title: 'À l\'hôtel', difficulty: 'A2', duration: '5 min', free: false },
];

// ── Dictées ──────────────────────────────────────────────────
const DICTEES = [
  { id: 'dictation_01', emoji: '👋', title: 'Salutations du quotidien', difficulty: 'A1', sentences: 5, free: true },
  { id: 'dictation_02', emoji: '☕', title: 'Au café polonais', difficulty: 'A1', sentences: 4, free: true },
  { id: 'dictation_03', emoji: '👤', title: 'Se présenter', difficulty: 'A1', sentences: 4, free: false },
];

// ── Component Barre de Progression Animée ─────────────────────
function AnimatedProgressBar({
  progress,
  color,
  style,
}: {
  progress: number;
  color?: string;
  style?: any;
}) {
  const animatedWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animatedWidth, {
      toValue: progress,
      duration: 350,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [progress]);

  const width = animatedWidth.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View
      style={[
        style,
        { width },
        color ? { backgroundColor: color } : null,
      ]}
    />
  );
}

export default function LearnScreen() {
  const { t } = useTranslation();
  const lang = useContentLang();
  const [activeTab, setActiveTab] = useState<LearnTab>('modules');
  const { user } = useUserStore();
  const { isPremium } = usePremiumGate();

  // Dériver les modules avec leurs stats réelles (un module sans aucune leçon n'est PAS affiché)
  const modules = useMemo(() => {
    return MODULE_METADATA.map(meta => {
      const regularLessons = getLessonsByModule(meta.id);
      const regularCompletedCount = regularLessons.filter(l => user?.progress.completedLessons.includes(l.id)).length;

      let totalItems = regularLessons.length;
      let totalCompletedItems = regularCompletedCount;

      if (MODULE_DICTATION_ENABLED) {
        const dictationSize = getModuleDictationSize(meta.id);
        if (dictationSize > 0) {
          totalItems += 1;
          const modNum = meta.id.split('_')[1] || meta.id;
          if (user?.progress.completedLessons.includes(`dictation_module_${modNum}`)) {
            totalCompletedItems += 1;
          }
        }
      }

      const progress = totalItems > 0 ? Math.min(100, Math.round((totalCompletedItems / totalItems) * 100)) : 0;

      return {
        ...meta,
        lessonCount: regularLessons.length,
        progress,
        difficulty: regularLessons[0]?.difficulty || ('A1' as DifficultyLevel),
      };
    }).filter(mod => mod.lessonCount > 0);
  }, [user?.progress.completedLessons, lang]);

  const allLessons = useMemo(() => getAllLessonsWithSynthetic(lang), [lang]);
  const totalLessons = allLessons.length;
  const totalCompleted = useMemo(() => {
    const completedSet = new Set(user?.progress.completedLessons ?? []);
    return allLessons.filter(l => completedSet.has(l.id)).length;
  }, [user?.progress.completedLessons, allLessons]);
  const globalProgress = totalLessons > 0 ? Math.min(100, Math.round((totalCompleted / totalLessons) * 100)) : 0;

  const regularTotal = ALL_LOCAL_LESSONS.length;
  const regularDone = useMemo(() => {
    const completedSet = new Set(user?.progress.completedLessons ?? []);
    return ALL_LOCAL_LESSONS.filter(l => completedSet.has(l.id)).length;
  }, [user?.progress.completedLessons]);

  const dictStats = useMemo(() => {
    if (!MODULE_DICTATION_ENABLED) return { total: 0, done: 0 };
    const completedSet = new Set(user?.progress.completedLessons ?? []);
    let total = 0;
    let done = 0;
    for (let i = 2; i <= 20; i++) {
      if (getModuleDictationSize(`module_${i}`) > 0) {
        total++;
        if (completedSet.has(`dictation_module_${i}`)) {
          done++;
        }
      }
    }
    return { total, done };
  }, [user?.progress.completedLessons]);

  const dictTotal = dictStats.total;
  const dictDone = dictStats.done;

  // Filtrer uniquement les dialogues et dictées qui ont du contenu réel
  const availableDialogues = useMemo(() => {
    return DIALOGUES.filter(d => DIALOGUE_DATA.some(data => data.id === d.id));
  }, []);

  const availableDictations = useMemo(() => {
    return DICTEES.filter(d => DICTATION_DATA.some(data => data.id === d.id));
  }, []);

  const TABS: Array<{ id: LearnTab; label: string; emoji: string }> = [
    { id: 'modules', label: t('learn.tabs.lessons'), emoji: '📚' },
    { id: 'dialogues', label: t('learn.tabs.dialogues'), emoji: '💬' },
    { id: 'dictees', label: t('learn.tabs.dictations'), emoji: '🎤' },
  ];

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      {/* Header */}
      <View style={s.header}>
        <Text style={s.headerTitle}>{t('learn.title')}</Text>
        <TouchableOpacity
          style={s.statsBtn}
          onPress={() => router.push('/stats')}
        >
          <Text style={s.statsBtnTxt}>📊</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs Navigation */}
      {SHOW_STANDALONE_DIALOGUES_DICTATIONS && (
        <View style={s.tabs}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[s.tab, activeTab === tab.id && s.tabActive]}
              onPress={() => setActiveTab(tab.id)}
            >
              <Text style={[s.tabLabel, activeTab === tab.id && s.tabLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>

        {/* ── MODULES PATH ── */}
        {(activeTab === 'modules' || !SHOW_STANDALONE_DIALOGUES_DICTATIONS) && (
          <View style={s.content}>
            {/* Progression globale */}
            <View style={s.progressCard}>
              <View style={s.progressRow}>
                <Text style={s.progressLabel}>{t('learn.global_progress')}</Text>
                <Text style={s.progressPct}>{globalProgress}%</Text>
              </View>
              <View style={s.progressTrack}>
                <AnimatedProgressBar progress={globalProgress} style={s.progressFill} />
              </View>
              <Text style={s.progressSub}>
                {MODULE_DICTATION_ENABLED
                  ? t('learn.global_progress_sub', { done: regularDone, total: regularTotal, dictDone, dictTotal })
                  : t('learn.lessons_completed', { completed: regularDone, total: regularTotal })}
              </Text>
            </View>

            {modules.map((mod, index) => {
              const isLocked = !mod.free && !isPremium;
              return (
                <TouchableOpacity
                  key={mod.id}
                  style={s.moduleCard}
                  onPress={() => {
                    if (isLocked) {
                      router.push('/paywall?reason=lesson');
                    } else {
                      router.push(`/module/${mod.id}`);
                    }
                  }}
                  activeOpacity={0.8}
                >
                  <View style={[s.moduleIcon, { backgroundColor: mod.color + '18' }]}>
                    <Text style={s.moduleEmoji}>{mod.emoji}</Text>
                    <View style={s.moduleNum}>
                      <Text style={s.moduleNumTxt}>{index + 1}</Text>
                    </View>
                  </View>

                  <View style={s.moduleBody}>
                    <Text style={s.moduleName}>{t(`modules.${mod.id}` as any)}</Text>
                    <View style={s.moduleMetaRow}>
                      <Text style={s.moduleMeta}>{mod.lessonCount} {t('learn.meta.lessons')} • {mod.difficulty}</Text>
                    </View>

                    {/* Barre de progression du module */}
                    <View style={s.moduleProgressTrack}>
                      <AnimatedProgressBar
                        progress={mod.progress}
                        color={mod.color}
                        style={s.moduleProgressFill}
                      />
                    </View>
                  </View>

                  {isLocked ? (
                    <Text style={s.lockIcon}>🔒</Text>
                  ) : (
                    <Text style={s.arrowIcon}>›</Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* ── DIALOGUES ── */}
        {SHOW_STANDALONE_DIALOGUES_DICTATIONS && activeTab === 'dialogues' && (
          <View style={s.content}>
            {availableDialogues.map((dlg) => (
              <TouchableOpacity
                key={dlg.id}
                style={s.contentCard}
                onPress={() => {
                  if (!dlg.free && !isPremium) {
                    router.push('/paywall?reason=lesson');
                  } else {
                    router.push(`/dialogue/${dlg.id}`);
                  }
                }}
              >
                <View style={s.contentCardLeft}>
                  <Text style={s.contentEmoji}>{dlg.emoji}</Text>
                </View>
                <View style={s.contentCardBody}>
                  <Text style={s.contentTitle}>{t(`dialogues.${dlg.id}` as any)}</Text>
                  <Text style={s.contentMetaTxt}>{dlg.difficulty} • {t('learn.meta.duration', { count: parseInt(dlg.duration) })}</Text>
                </View>
                {!dlg.free && !isPremium ? <Text style={s.lockIcon}>🔒</Text> : <Text style={s.arrowIcon}>›</Text>}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* ── DICTÉES ── */}
        {SHOW_STANDALONE_DIALOGUES_DICTATIONS && activeTab === 'dictees' && (
          <View style={s.content}>
            {availableDictations.map((dict) => (
              <TouchableOpacity
                key={dict.id}
                style={s.contentCard}
                onPress={() => {
                  if (!dict.free && !isPremium) {
                    router.push('/paywall?reason=dictation');
                  } else {
                    router.push(`/dictation/${dict.id}`);
                  }
                }}
              >
                <View style={s.contentCardLeft}>
                  <Text style={s.contentEmoji}>{dict.emoji}</Text>
                </View>
                <View style={s.contentCardBody}>
                  <Text style={s.contentTitle}>{t(`dictations.${dict.id}` as any)}</Text>
                  <Text style={s.contentMetaTxt}>{dict.difficulty} • {dict.sentences} {t('learn.meta.sentences')}</Text>
                </View>
                {!dict.free && !isPremium ? <Text style={s.lockIcon}>🔒</Text> : <Text style={s.arrowIcon}>›</Text>}
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
  },
  headerTitle: { fontSize: 24, fontWeight: '900', color: COLORS.textPrimary },
  statsBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center',
  },
  statsBtnTxt: { fontSize: 20 },

  tabs: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  tab: {
    paddingVertical: 12,
    marginRight: 24,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: COLORS.primary },
  tabLabel: { fontSize: 15, fontWeight: '700', color: COLORS.textMuted },
  tabLabelActive: { color: COLORS.primary },

  scrollContent: { paddingTop: SPACING.md },
  content: { paddingHorizontal: SPACING.lg, gap: 16 },

  progressCard: {
    backgroundColor: '#F9FAFB', borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.md, gap: 8, marginBottom: 8,
  },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressLabel: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  progressPct: { fontSize: 16, fontWeight: '900', color: COLORS.primary },
  progressTrack: { height: 10, backgroundColor: '#E5E7EB', borderRadius: 5, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 5 },
  progressSub: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },

  moduleCard: {
    flexDirection: 'row', alignItems: 'center', gap: 16,
    backgroundColor: '#FFFFFF', borderRadius: BORDER_RADIUS.xl,
    padding: 16, borderWidth: 2, borderColor: '#F3F4F6',
  },
  moduleIcon: {
    width: 60, height: 60, borderRadius: 15,
    alignItems: 'center', justifyContent: 'center', position: 'relative',
  },
  moduleEmoji: { fontSize: 30 },
  moduleNum: {
    position: 'absolute', top: -6, left: -6,
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: COLORS.textPrimary, alignItems: 'center', justifyContent: 'center',
  },
  moduleNumTxt: { fontSize: 10, fontWeight: '800', color: '#FFFFFF' },
  moduleBody: { flex: 1, gap: 6 },
  moduleName: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  moduleMetaRow: { flexDirection: 'row', alignItems: 'center' },
  moduleMeta: { fontSize: 13, color: COLORS.textMuted, fontWeight: '600' },
  moduleProgressTrack: { height: 4, backgroundColor: '#F3F4F6', borderRadius: 2, marginTop: 4 },
  moduleProgressFill: { height: '100%', borderRadius: 2 },

  lockIcon: { fontSize: 18, opacity: 0.5 },
  arrowIcon: { fontSize: 24, color: '#D1D5DB' },

  contentCard: {
    flexDirection: 'row', alignItems: 'center', gap: 16,
    backgroundColor: '#FFFFFF', borderRadius: BORDER_RADIUS.lg,
    padding: 14, borderWidth: 2, borderColor: '#F3F4F6',
  },
  contentCardLeft: {
    width: 48, height: 48, borderRadius: 12,
    backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center',
  },
  contentEmoji: { fontSize: 24 },
  contentCardBody: { flex: 1, gap: 2 },
  contentTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  contentMetaTxt: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
});
