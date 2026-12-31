// ============================================================
// app/(tabs)/profile.tsx — VERSION MISE À JOUR
// Profil complet — auth, sync, paramètres, notifications
// ============================================================

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ScrollView, View, Text, TouchableOpacity, StyleSheet,
  Switch, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useUserStore } from '@/store/userStore';
import { usePremiumGate } from '@/hooks/usePremiumGate';
import { useAuth } from '@/hooks/useAuth';
import { useSync } from '@/hooks/useSync';
import { useProgress } from '@/hooks/useProgress';
import { useGamification, ALL_ACHIEVEMENTS } from '@/hooks/useGamification';
import {
  loadSettings, saveSettings, scheduleDailyReminder,
  cancelNotification,
} from '@/services/notifications';
import { setAppLanguage } from '@/utils/language';
import { ALL_MODULE_DIALOGUES } from '@/content/dialogues/moduleDialogues';
import { toDateKey } from '@/utils/activityUtils';
import { isNew, isDue, isSolid } from '@/utils/srsEngine';
import { makeCardsDue } from '@/utils/srsData';
import { COLORS, SPACING, BORDER_RADIUS } from '@/constants';
import { MONETIZATION_ENABLED } from '@/config/appConfig';

export default function ProfileScreen() {
  const { t } = useTranslation();
  const { user } = useUserStore();
  const { isPremium } = usePremiumGate();
  const { logout, isAnonymous } = useAuth();
  const { syncStatus, lastSyncAt, forceSync } = useSync();
  const { allAchievements } = useGamification();
  const {
    streakDays, totalXp, completedLessonsCount, discoveredWordsCount,
    refreshDailyStats
  } = useProgress();

  const [notifDaily, setNotifDaily] = useState(true);
  const [notifStreak, setNotifStreak] = useState(true);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  // Rafraîchir les stats quand l'écran gagne le focus
  useFocusEffect(
    useCallback(() => {
      refreshDailyStats();
    }, [refreshDailyStats])
  );

  // Charger les préférences de notifications
  useEffect(() => {
    loadSettings().then(s => {
      setNotifDaily(s.dailyReminder);
      setNotifStreak(s.streakAlert);
      setSettingsLoaded(true);
    });
  }, []);

  const handleNotifDaily = async (value: boolean) => {
    setNotifDaily(value);
    await saveSettings({ dailyReminder: value });
    if (value) {
      await scheduleDailyReminder('09:00');
    } else {
      await cancelNotification('daily_reminder');
    }
  };

  const handleNotifStreak = async (value: boolean) => {
    setNotifStreak(value);
    await saveSettings({ streakAlert: value });
    if (!value) await cancelNotification('streak_alert');
  };

  const handleLogout = () => {
    Alert.alert(
      t('profile.logout.alert_title'),
      isAnonymous
        ? t('profile.logout.alert_msg_anon')
        : t('profile.logout.alert_msg'),
      [
        { text: t('profile.logout.cancel'), style: 'cancel' },
        {
          text: isAnonymous ? t('profile.logout.btn_anon') : t('profile.logout.btn'),
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/onboarding');
          },
        },
      ]
    );
  };

  const handleSelectLanguage = () => {
    Alert.alert(
      t('profile.menu.language'),
      undefined,
      [
        { text: 'Français', onPress: () => setAppLanguage('fr') },
        { text: 'English', onPress: () => setAppLanguage('en') },
        { text: t('profile.logout.cancel'), style: 'cancel' },
      ]
    );
  };

  // Badges débloqués
  const unlockedIds = user?.achievements ?? [];
  const unlockedAchievements = allAchievements.filter(a => unlockedIds.includes(a.id));
  const lockedAchievements = allAchievements.filter(a => !unlockedIds.includes(a.id)).slice(0, 4);

  const regularLessonsCompletedCount = useMemo(() => {
    return (user?.progress.completedLessons ?? []).filter(id => id.startsWith('lesson_')).length;
  }, [user?.progress.completedLessons]);

  const STATS = [
    { label: t('profile.stats.streak'), value: streakDays, emoji: '🔥' },
    { label: t('profile.stats.xp'), value: totalXp, emoji: '⭐' },
    { label: t('profile.stats.lessons'), value: regularLessonsCompletedCount, emoji: '📚' },
    { label: t('profile.stats.words'), value: discoveredWordsCount, emoji: '🧠' },
  ];

  const syncLabel = {
    idle: t('profile.sync.idle'),
    syncing: t('profile.sync.syncing'),
    synced: t('profile.sync.synced', { time: lastSyncAt ? new Date(lastSyncAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '' }),
    error: t('profile.sync.error'),
    offline: t('profile.sync.offline'),
  }[syncStatus];

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Avatar & identité ── */}
        <View style={s.avatarSection}>
          <View style={s.avatar}>
            <Text style={s.avatarEmoji}>
              {isPremium ? '👑' : isAnonymous ? '👤' : '😊'}
            </Text>
          </View>
          <Text style={s.name}>{user?.displayName ?? 'Apprenant'}</Text>
          <Text style={s.level}>{t('profile.level', { count: user?.level ?? 1 })} · {user?.xp ?? 0} XP</Text>

          {/* Badge premium ou anonyme */}
          {MONETIZATION_ENABLED && isPremium ? (
            <View style={s.premiumBadge}>
              <Text style={s.premiumBadgeTxt}>{t('profile.unlimited_access')}</Text>
            </View>
          ) : isAnonymous ? (
            <TouchableOpacity
              style={s.loginBtn}
              onPress={() => router.push('/auth/login')}
            >
              <Text style={s.loginBtnTxt}>{t('profile.create_account')}</Text>
            </TouchableOpacity>
          ) : !MONETIZATION_ENABLED ? null : (
            <View style={s.emailBadge}>
              <Text style={s.emailBadgeTxt}>{t('profile.account_connected')}</Text>
            </View>
          )}
        </View>

        {/* ── Statistiques ── */}
        <View style={s.statsGrid}>
          {STATS.map((stat) => (
            <View key={stat.label} style={s.statBox}>
              <Text style={s.statEmoji}>{stat.emoji}</Text>
              <Text style={s.statValue}>{stat.value}</Text>
              <Text style={s.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* ── Badges débloqués ── */}
        {unlockedAchievements.length > 0 && (
          <>
            <Text style={s.sectionTitle}>{t('profile.sections.badges')}</Text>
            <View style={s.badgesWrap}>
              {unlockedAchievements.map((a) => (
                <View key={a.id} style={[s.badge, s.badgeUnlocked]}>
                  <Text style={s.badgeEmoji}>{a.icon}</Text>
                  <Text style={s.badgeTitle}>{t(a.title as any)}</Text>
                </View>
              ))}
              {lockedAchievements.map((a) => (
                <View key={a.id} style={[s.badge, s.badgeLocked]}>
                  <Text style={[s.badgeEmoji, { opacity: 0.25 }]}>{a.icon}</Text>
                  <Text style={[s.badgeTitle, { opacity: 0.35 }]}>{t(a.title as any)}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        {/* ── Notifications ── */}
        <Text style={s.sectionTitle}>{t('profile.sections.notifications')}</Text>
        <View style={s.settingsCard}>
          <View style={s.settingRow}>
            <View style={s.settingLeft}>
              <Text style={s.settingLabel}>{t('profile.notif.daily')}</Text>
              <Text style={s.settingDesc}>{t('profile.notif.daily_desc')}</Text>
            </View>
            <Switch
              value={notifDaily}
              onValueChange={handleNotifDaily}
              trackColor={{ false: COLORS.surfaceAlt, true: COLORS.primary + '60' }}
              thumbColor={notifDaily ? COLORS.primary : COLORS.textMuted}
            />
          </View>

          <View style={[s.settingRow, { borderBottomWidth: 0 }]}>
            <View style={s.settingLeft}>
              <Text style={s.settingLabel}>{t('profile.notif.streak')}</Text>
              <Text style={s.settingDesc}>{t('profile.notif.streak_desc')}</Text>
            </View>
            <Switch
              value={notifStreak}
              onValueChange={handleNotifStreak}
              trackColor={{ false: COLORS.surfaceAlt, true: COLORS.primary + '60' }}
              thumbColor={notifStreak ? COLORS.primary : COLORS.textMuted}
            />
          </View>
        </View>

        {/* ── Synchronisation ── */}
        <Text style={s.sectionTitle}>{t('profile.sections.sync')}</Text>
        <View style={s.settingsCard}>
          <View style={s.settingRow}>
            <View style={s.settingLeft}>
              <Text style={s.settingLabel}>{t('profile.sync.status')}</Text>
              <Text style={s.settingDesc}>{syncLabel}</Text>
            </View>
            <TouchableOpacity
              style={[s.syncBtn, syncStatus === 'syncing' && s.syncBtnDisabled]}
              onPress={forceSync}
              disabled={syncStatus === 'syncing'}
            >
              {syncStatus === 'syncing'
                ? <ActivityIndicator size="small" color={COLORS.primary} />
                : <Text style={s.syncBtnTxt}>{t('profile.sync.btn')}</Text>
              }
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Menu ── */}
        <Text style={s.sectionTitle}>{t('profile.sections.settings')}</Text>
        <View style={s.menuCard}>
          {[
            MONETIZATION_ENABLED ? { emoji: '⭐', label: t('profile.menu.premium'), action: () => router.push('/(tabs)/premium') } : null,
            { emoji: '🌍', label: t('profile.menu.language'), action: handleSelectLanguage },
            { emoji: '❓', label: t('profile.menu.help'), action: () => {} },
            { emoji: '⭐', label: t('profile.menu.rate'), action: () => {} },
            { emoji: '📤', label: t('profile.menu.share'), action: () => {} },
          ].filter(Boolean).map((item: any, i, arr) => (
            <TouchableOpacity
              key={item.label}
              style={[s.menuRow, i === arr.length - 1 && { borderBottomWidth: 0 }]}
              onPress={item.action}
            >
              <Text style={s.menuEmoji}>{item.emoji}</Text>
              <Text style={s.menuLabel}>{item.label}</Text>
              <Text style={s.menuArrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Déconnexion ── */}
        <TouchableOpacity style={s.logoutBtn} onPress={handleLogout}>
          <Text style={s.logoutTxt}>
            {isAnonymous ? t('profile.logout.btn_anon') : t('profile.logout.btn')}
          </Text>
        </TouchableOpacity>

        {/* ── Section Développement (Mode TEST) ── */}
        {__DEV__ && (
          <View style={{ marginTop: SPACING.md }}>
            {(() => {
              const cards = Object.values(user?.progress.srsCards ?? {});
              const todayKey = toDateKey();
              const totalCards = cards.length;
              const newCards = cards.filter(c => isNew(c)).length;
              const dueCards = cards.filter(c => isDue(c, todayKey)).length;
              const solidCards = cards.filter(c => isSolid(c)).length;

              return (
                <View style={{ gap: 8, marginBottom: SPACING.sm }}>
                  <Text style={[s.sectionTitle, { fontSize: 13, marginBottom: 0 }]}>
                    🧠 SRS : {totalCards} cartes · nouvelles : {newCards} · dues : {dueCards} · solides : {solidCards}
                  </Text>
                  <TouchableOpacity
                    style={{
                      backgroundColor: COLORS.surfaceAlt,
                      paddingVertical: 8,
                      paddingHorizontal: 12,
                      borderRadius: BORDER_RADIUS.md,
                      borderWidth: 1,
                      borderColor: '#E5E7EB',
                      alignSelf: 'flex-start',
                    }}
                    onPress={() => {
                      if (user?.progress) {
                        const updatedCards = makeCardsDue(user.progress.srsCards ?? {}, toDateKey());
                        useUserStore.getState().updateUser({
                          progress: {
                            ...user.progress,
                            srsCards: updatedCards,
                          },
                        });
                      }
                    }}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '700', color: COLORS.primary }}>
                      ⚡ DEV : Rendre les cartes dues
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })()}
            <Text style={s.sectionTitle}>🧪 DEV : Test des Dialogues ({ALL_MODULE_DIALOGUES.length})</Text>
            <View style={s.menuCard}>
              {ALL_MODULE_DIALOGUES.map((dlg, i, arr) => (
                <TouchableOpacity
                  key={dlg.id}
                  style={[s.menuRow, i === arr.length - 1 && { borderBottomWidth: 0 }]}
                  onPress={() => router.push({
                    pathname: '/module-dialogue/[id]',
                    params: { id: dlg.id, test: '1' },
                  })}
                >
                  <Text style={s.menuEmoji}>💬</Text>
                  <Text style={[s.menuLabel, { fontSize: 13 }]}>
                    Module {dlg.moduleId.replace('module_', '')} : {dlg.titleFr}
                  </Text>
                  <Text style={s.menuArrow}>›</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Version */}
        <Text style={s.version}>Polish with Kasia v1.0.0</Text>

        <View style={{ height: SPACING.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },

  avatarSection: {
    alignItems: 'center', padding: SPACING.xl,
    backgroundColor: COLORS.white, marginBottom: SPACING.md,
  },
  avatar: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: COLORS.primary + '15',
    alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.sm,
  },
  avatarEmoji: { fontSize: 44 },
  name: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary },
  level: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, marginBottom: 14 },

  premiumBadge: {
    backgroundColor: '#FFF8DC', borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: 16, paddingVertical: 6,
    borderWidth: 1.5, borderColor: '#D4AF37',
  },
  premiumBadgeTxt: { fontSize: 13, fontWeight: '800', color: '#92400E' },

  loginBtn: {
    backgroundColor: COLORS.primary, borderRadius: BORDER_RADIUS.full,
    paddingVertical: 10, paddingHorizontal: SPACING.lg,
  },
  loginBtnTxt: { color: COLORS.white, fontSize: 13, fontWeight: '700' },

  emailBadge: {
    backgroundColor: COLORS.successLight, borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: 16, paddingVertical: 6,
  },
  emailBadgeTxt: { fontSize: 13, fontWeight: '700', color: COLORS.success },

  statsGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 12,
    paddingHorizontal: SPACING.lg, marginBottom: SPACING.md,
  },
  statBox: {
    width: '47%', backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.lg, padding: SPACING.md,
    alignItems: 'center', gap: 4,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  statEmoji: { fontSize: 24 },
  statValue: { fontSize: 26, fontWeight: '900', color: COLORS.textPrimary },
  statLabel: { fontSize: 11, color: COLORS.textMuted, textAlign: 'center' },

  sectionTitle: {
    fontSize: 15, fontWeight: '800', color: COLORS.textPrimary,
    marginHorizontal: SPACING.lg, marginBottom: 10, marginTop: 4,
  },

  badgesWrap: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 10,
    paddingHorizontal: SPACING.lg, marginBottom: SPACING.md,
  },
  badge: {
    alignItems: 'center', gap: 4, padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.lg, width: 68,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  badgeUnlocked: { backgroundColor: COLORS.white },
  badgeLocked: { backgroundColor: COLORS.surfaceAlt },
  badgeEmoji: { fontSize: 28 },
  badgeTitle: { fontSize: 9, color: COLORS.textMuted, textAlign: 'center', fontWeight: '600' },

  settingsCard: {
    backgroundColor: COLORS.white, borderRadius: BORDER_RADIUS.xl,
    marginHorizontal: SPACING.lg, marginBottom: SPACING.md, overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: SPACING.md,
    borderBottomWidth: 1, borderBottomColor: COLORS.surfaceAlt,
  },
  settingLeft: { flex: 1 },
  settingLabel: { fontSize: 15, fontWeight: '600', color: COLORS.textPrimary },
  settingDesc: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },

  syncBtn: {
    backgroundColor: COLORS.primary + '15',
    borderRadius: BORDER_RADIUS.md, paddingHorizontal: 16, paddingVertical: 8,
    borderWidth: 1, borderColor: COLORS.primary + '30',
    minWidth: 56, alignItems: 'center',
  },
  syncBtnDisabled: { opacity: 0.5 },
  syncBtnTxt: { fontSize: 13, fontWeight: '700', color: COLORS.primary },

  menuCard: {
    backgroundColor: COLORS.white, borderRadius: BORDER_RADIUS.xl,
    marginHorizontal: SPACING.lg, marginBottom: SPACING.md, overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    padding: SPACING.md,
    borderBottomWidth: 1, borderBottomColor: COLORS.surfaceAlt,
  },
  menuEmoji: { fontSize: 20, width: 28 },
  menuLabel: { flex: 1, fontSize: 15, color: COLORS.textPrimary, fontWeight: '500' },
  menuArrow: { fontSize: 20, color: COLORS.textMuted },

  logoutBtn: {
    marginHorizontal: SPACING.lg, marginBottom: SPACING.md,
    backgroundColor: COLORS.errorLight, borderRadius: BORDER_RADIUS.xl,
    paddingVertical: 16, alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.error + '30',
  },
  logoutTxt: { fontSize: 15, fontWeight: '700', color: COLORS.error },

  version: {
    fontSize: 11, color: COLORS.textMuted, textAlign: 'center', marginBottom: SPACING.sm,
  },
});
