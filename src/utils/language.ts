// ============================================================
// src/utils/language.ts
// Fonction centralisée de changement de langue
// ============================================================

import i18n from '@/config/i18n';
import { useUserStore } from '@/store/userStore';
import { loadSettings, scheduleDailyReminder } from '@/services/notifications';

export async function setAppLanguage(lang: 'fr' | 'en'): Promise<void> {
  await i18n.changeLanguage(lang);
  useUserStore.getState().setLanguage(lang);

  try {
    const settings = await loadSettings();
    if (settings.dailyReminder) {
      await scheduleDailyReminder(settings.dailyReminderTime ?? '09:00');
    }
  } catch (e) {
    console.warn('Erreur reprogrammation notification après changement de langue:', e);
  }
}
