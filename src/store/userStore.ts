// ============================================================
// src/store/userStore.ts
// État global de l'utilisateur avec Zustand
// ============================================================

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User, Subscription, ActivityLogDay } from '@/types';
import type { CardState } from '@/utils/srsEngine';
import { toDateKey, pruneActivityLog, mergeActivityLogs } from '@/utils/activityUtils';
import { calculateLevel, mergeUsers } from '@/utils/userMerge';
import { applyReviewSessionToUser, applyCardReviewToUser } from '@/utils/srsData';

interface UserStore {
  user: User | null;
  subscription: Subscription | null;
  isLoading: boolean;
  isOnboarded: boolean;
  _hasHydrated: boolean; // Ajouté

  // Actions
  setUser: (user: User | null) => void;
  updateUser: (updates: Partial<User>) => void;
  setSubscription: (subscription: Subscription | null) => void;
  applyReviewSession: (updatedCards: CardState[], cardsReviewedCount: number, todayKey: string) => void;
  applyCardReview: (cardState: CardState, isNewCard: boolean, todayKey: string) => void;
  addXP: (amount: number) => void;
  recordActivity: (delta: {
    seconds?: number;
    lessonsCompleted?: number;
    xp?: number;
    exercisesDone?: number;
  }) => void;
  loseHeart: () => void;
  refillHearts: () => void;
  setLanguage: (lang: 'fr' | 'en') => void;
  setOnboarded: (value: boolean) => void;
  setLoading: (isLoading: boolean) => void;
  setHasHydrated: (value: boolean) => void; // Ajouté
  reset: () => void;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      user: null,
      subscription: null,
      isLoading: true,
      isOnboarded: false,
      _hasHydrated: false,

      setUser: (user) => {
        const currentUser = get().user;
        let mode: 'merge' | 'adoption' | 'replace' = 'replace';
        let newUserObj: User | null = user;

        if (currentUser && user) {
          if (currentUser.id === user.id) {
            mode = 'merge';
            newUserObj = mergeUsers(currentUser, user);
          } else if (currentUser.id.startsWith('anon_')) {
            mode = 'adoption';
            newUserObj = mergeUsers(currentUser, user);
          }
        }

        if (__DEV__) {
          console.log('[setUser debug]', {
            mode,
            oldId: currentUser?.id,
            newId: user?.id,
            oldXp: currentUser?.xp,
            newXp: user?.xp,
            oldLessons: currentUser?.progress?.completedLessons?.length ?? 0,
            newLessons: user?.progress?.completedLessons?.length ?? 0,
            level: newUserObj?.level,
            language: newUserObj?.language,
            dailyGoal: newUserObj?.dailyGoal,
          });
        }

        set({ user: newUserObj });
      },

      updateUser: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates, updatedAt: new Date() } : null,
        })),

      setSubscription: (subscription) => set({ subscription }),

      recordActivity: (delta) =>
        set((state) => {
          if (!state.user) return {};
          const dateKey = toDateKey();
          const currentLog = state.user.activityLog ?? {};
          const currentDay = currentLog[dateKey] ?? {
            seconds: 0,
            lessonsCompleted: 0,
            xp: 0,
            exercisesDone: 0,
          };

          const updatedDay: ActivityLogDay = {
            ...currentDay,
            seconds: (currentDay.seconds ?? 0) + (delta.seconds ?? 0),
            lessonsCompleted: (currentDay.lessonsCompleted ?? 0) + (delta.lessonsCompleted ?? 0),
            xp: (currentDay.xp ?? 0) + (delta.xp ?? 0),
            exercisesDone: (currentDay.exercisesDone ?? 0) + (delta.exercisesDone ?? 0),
          };

          if (__DEV__) {
            console.log('[activityLog]', dateKey, JSON.stringify(updatedDay));
          }

          const updatedLog = pruneActivityLog({
            ...currentLog,
            [dateKey]: updatedDay,
          }, 400);

          return {
            user: {
              ...state.user,
              activityLog: updatedLog,
              updatedAt: new Date(),
            },
          };
        }),

      addXP: (amount) =>
        set((state) => {
          if (!state.user) return {};
          const newXp = (state.user.xp || 0) + amount;
          const { level, xpToNextLevel } = calculateLevel(newXp);

          const dateKey = toDateKey();
          const currentLog = state.user.activityLog ?? {};
          const currentDay = currentLog[dateKey] ?? {
            seconds: 0,
            lessonsCompleted: 0,
            xp: 0,
            exercisesDone: 0,
          };

          const updatedDay: ActivityLogDay = {
            ...currentDay,
            xp: (currentDay.xp ?? 0) + amount,
          };

          if (__DEV__) {
            console.log('[activityLog]', dateKey, JSON.stringify(updatedDay));
          }

          const updatedLog = pruneActivityLog({
            ...currentLog,
            [dateKey]: updatedDay,
          }, 400);

          return {
            user: {
              ...state.user,
              xp: newXp,
              level,
              xpToNextLevel,
              activityLog: updatedLog,
              progress: {
                ...state.user.progress,
                totalXpEarned: (state.user.progress?.totalXpEarned || 0) + amount,
              },
              updatedAt: new Date(),
            },
          };
        }),

      loseHeart: () =>
        set((state) => {
          if (!state.user) return {};
          return {
            user: {
              ...state.user,
              hearts: Math.max(0, (state.user.hearts || 0) - 1),
              updatedAt: new Date(),
            },
          };
        }),

      refillHearts: () =>
        set((state) => {
          if (!state.user) return {};
          return {
            user: {
              ...state.user,
              hearts: state.user.maxHearts || 5,
              updatedAt: new Date()
            },
          };
        }),

      setLanguage: (lang) =>
        set((state) => ({
          user: state.user ? { ...state.user, language: lang as any, updatedAt: new Date() } : null,
        })),

      setOnboarded: (value) => {
        set({ isOnboarded: value });
      },

      setLoading: (isLoading) => set({ isLoading }),
      setHasHydrated: (value) => set({ _hasHydrated: value }),

      applyReviewSession: (updatedCards, cardsReviewedCount, todayKey) =>
        set((state) =>
          state.user
            ? { user: applyReviewSessionToUser(state.user, updatedCards, cardsReviewedCount, todayKey) }
            : {}
        ),

      applyCardReview: (cardState, isNewCard, todayKey) =>
        set((state) =>
          state.user
            ? { user: applyCardReviewToUser(state.user, cardState, isNewCard, todayKey) }
            : {}
        ),

      reset: () => {
        if (__DEV__) {
          console.log('[reset] appelé');
        }
        set({ user: null, subscription: null, isOnboarded: false });
      },
    }),
    {
      name: 'user-storage',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
