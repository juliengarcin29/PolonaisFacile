// ============================================================
// app/_layout.tsx  — VERSION MISE À JOUR (remplace l'ancienne)
// Layout racine — auth silencieuse, sync, notifications
// ============================================================

import { COLORS } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { syncService } from '@/services/firebase/syncService';
import { setupNotifications } from '@/services/notifications';
import { useUserStore } from '@/store/userStore';
import { toDateKey } from '@/utils/activityUtils';
import { ensureCardsForProgress } from '@/utils/srsData';
import i18n from '@/config/i18n';
import '@/config/i18n';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { setOnboarded, setLoading, user, _hasHydrated, isOnboarded } = useUserStore();
  const { signInSilently } = useAuth();
  const [appReady, setAppReady] = useState(false);
  const [langReady, setLangReady] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    async function syncLanguage() {
      // Garde-fou 1.5s
      timer = setTimeout(() => {
        setLangReady(true);
      }, 1500);

      if (!_hasHydrated) return;

      if (isOnboarded && user?.language && i18n.language !== user.language) {
        try {
          await i18n.changeLanguage(user.language);
        } catch (e) {
          console.warn('[i18n] Error syncing stored language:', e);
        }
      }

      setLangReady(true);
      clearTimeout(timer);
    }

    syncLanguage();

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [_hasHydrated, user?.language, isOnboarded]);

  useEffect(() => {
    async function prepare() {
      try {
        // 1. Vérifier onboarding
        const onboarded = await AsyncStorage.getItem('isOnboarded');
        if (onboarded === 'true') {
          useUserStore.setState({ isOnboarded: true });
        }

        // 2. Connexion anonyme silencieuse
        await signInSilently();

        // 3. Synchronisation en arrière-plan (si réseau dispo)
        const needsSync = await syncService.needsSync();
        if (needsSync) {
          syncService.fullSync().catch(() => {/* silencieux */});
        }

      } catch (e) {
        console.warn('Erreur initialisation:', e);
      } finally {
        setLoading(false);
        setAppReady(true);
      }
    }

    prepare();
  }, []);

  useEffect(() => {
    if (appReady && langReady) {
      SplashScreen.hideAsync().catch(console.warn);
    }
  }, [appReady, langReady]);

  const hasHydrated = useUserStore((s) => s._hasHydrated);
  const userId = useUserStore((s) => s.user?.id);

  useEffect(() => {
    if (hasHydrated && userId) {
      const currentUser = useUserStore.getState().user;
      if (currentUser?.progress) {
        const todayKey = toDateKey();
        const updatedProgress = ensureCardsForProgress(currentUser.progress, todayKey);
        if (updatedProgress !== currentUser.progress) {
          useUserStore.getState().updateUser({ progress: updatedProgress });
        }
      }
    }
  }, [hasHydrated, userId]);

  if (!appReady || !langReady) return null;

  return (
    <>
      <StatusBar style="light" backgroundColor={COLORS.primary} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="auth" />
        <Stack.Screen
          name="lesson/[id]"
          options={{ animation: 'slide_from_right', gestureEnabled: false }}
        />
        <Stack.Screen
          name="flashcard/[moduleId]"
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="quiz/[id]"
          options={{ animation: 'slide_from_bottom' }}
        />
        <Stack.Screen
          name="module-dialogue/[id]"
          options={{ animation: 'slide_from_right', gestureEnabled: false }}
        />
        <Stack.Screen
          name="review/session"
          options={{ animation: 'slide_from_bottom', gestureEnabled: false }}
        />
      </Stack>
    </>
  );
}
