"use client"

import { useLanguage } from '@/contexts/language-context';
import { translations } from '@/lib/translations';

export function useLocalization() {
  const { language } = useLanguage();
  return translations[language];
}
