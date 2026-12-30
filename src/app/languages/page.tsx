"use client";

import { useState, useEffect } from 'react';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import {
  SUPPORTED_LANGUAGES,
  normalizeLanguageCode,
  type SupportedLanguageCode,
} from '@/lib/languages';

const translations: Record<string, { heading: string; description: string }> = {
  en: {
    heading: 'Choose Your Language',
    description: 'Select a language preference for localized typing passages and interface previews.',
  },
  hi: {
    heading: 'अपनी भाषा चुनें',
    description: 'स्थानीयकृत टाइपिंग अभ्यास और इंटरफ़ेस पूर्वावलोकन के लिए अपनी भाषा चुनें।',
  },
  es: {
    heading: 'Elige tu idioma',
    description: 'Selecciona un idioma preferido para practicar escritura localizada y ver la interfaz.',
  },
  fr: {
    heading: 'Choisissez votre langue',
    description: 'Sélectionnez une langue pour prévisualiser les exercices et les libellés localisés.',
  },
  de: {
    heading: 'Wähle deine Sprache',
    description: 'Wähle eine Sprache, um lokalisierte Übungen und Oberflächen-Vorschauen zu testen.',
  },
};

export default function LanguagesPage() {
  const [lang, setLang] = useState<SupportedLanguageCode>('en');

  useEffect(() => {
    const stored = localStorage.getItem('preferredLang');
    if (stored) setLang(normalizeLanguageCode(stored));
  }, []);

  const handleSetLang = (code: string) => {
    const nextLanguage = normalizeLanguageCode(code);
    setLang(nextLanguage);
    localStorage.setItem('preferredLang', nextLanguage);
  };

  const t = translations[lang as keyof typeof translations] ?? translations.en;

  return (
    <div
      style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
      className="flex min-h-screen flex-col bg-[#02050b] text-slate-100"
    >
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 pb-16 pt-28 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="rounded-full border border-[#00d4b8]/30 bg-[#00d4b8]/10 px-3 py-1 font-code text-[11px] uppercase tracking-[0.2em] text-[#00d4b8]">
            Beta Preview
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white">{t.heading}</h1>
        <p className="max-w-prose text-sm leading-relaxed text-slate-400">{t.description}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          {SUPPORTED_LANGUAGES.map((language) => (
            <Button
              key={language.code}
              variant={lang === language.code ? 'primary' : 'secondary'}
              onClick={() => handleSetLang(language.code)}
            >
              {language.nativeLabel}
            </Button>
          ))}
        </div>
        <div className="mt-8 rounded-2xl border border-white/[0.08] bg-[#060b16] p-6">
          <p className="font-code text-[11px] uppercase tracking-wider text-slate-500">
            Sample Preview ({lang.toUpperCase()})
          </p>
          <p className="mt-3 text-base text-slate-200">
            {lang === 'en' && 'Hello! Precision turns every deliberate keystroke into clean velocity.'}
            {lang === 'hi' && 'नमस्ते! सटीकता हर टाइप किए गए अक्षर को सहज गति में बदल देती है।'}
            {lang === 'es' && '¡Hola! La precisión transforma cada pulsación constante en velocidad real.'}
            {lang === 'fr' && 'Bonjour ! La précision transforme chaque frappe régulière en vitesse fluide.'}
            {lang === 'de' && 'Hallo! Präzision verwandelt jeden sauberen Tastenanschlag in mühelose Geschwindigkeit.'}
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
