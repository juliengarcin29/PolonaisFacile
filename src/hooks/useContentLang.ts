// ============================================================
// src/hooks/useContentLang.ts
// Hook React réactif pour la langue du contenu pédagogique
// ============================================================

import { useTranslation } from 'react-i18next';
import { normalizeContentLang } from '@/utils/contentText';

export function useContentLang(): string {
  const { i18n } = useTranslation();
  return normalizeContentLang(i18n.language);
}
