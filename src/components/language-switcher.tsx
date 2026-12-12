'use client';

import { useLanguage } from '@/lib/language-context';
import { Check } from 'lucide-react';

const locales = [
  { code: 'nl', label: 'NL', flag: '🇳🇱' },
  { code: 'en', label: 'EN', flag: '🇬🇧' },
  { code: 'de', label: 'DE', flag: '🇩🇪' },
] as const;

export function LanguageSwitcher() {
  const { locale, setLocale } = useLanguage();

  return (
    <div className="flex items-center gap-1 p-1 rounded-full border border-white/10 bg-white/5">
      {locales.map((loc) => (
        <button
          key={loc.code}
          onClick={() => setLocale(loc.code)}
          className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-colors ${
            locale === loc.code
              ? 'bg-[#c8102e] text-white'
              : 'text-zinc-400 hover:text-white'
          }`}
          aria-label={`Switch to ${loc.label}`}
          title={`Switch to ${loc.label}`}
        >
          <span>{loc.flag}</span>
          <span className="hidden sm:inline">{loc.label}</span>
          {locale === loc.code && <Check className="w-3 h-3" />}
        </button>
      ))}
    </div>
  );
}
