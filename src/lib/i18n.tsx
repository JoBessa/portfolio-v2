"use client";

// i18n côté client : le site est un fullpage app — plutôt que de préfixer
// les routes par la locale, la langue est un état client persisté. Le serveur
// rend toujours le français ; la préférence (localStorage, sinon langue du
// navigateur) est appliquée au montage, pendant que le preloader couvre
// encore la page. Un script inline dans layout.tsx aligne <html lang> avant
// la première peinture.

import { createContext, useContext, useEffect, useState } from "react";

export const LANGS = ["fr", "en"] as const;
export type Lang = (typeof LANGS)[number];

export const LANG_STORAGE_KEY = "lang";
const DEFAULT_LANG: Lang = "fr";

function isLang(value: string | null): value is Lang {
  return (LANGS as readonly string[]).includes(value ?? "");
}

const LangContext = createContext<{
  lang: Lang;
  setLang: (lang: Lang) => void;
}>({ lang: DEFAULT_LANG, setLang: () => {} });

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(DEFAULT_LANG);

  useEffect(() => {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (isLang(stored)) {
      setLangState(stored);
    } else if (!navigator.language.toLowerCase().startsWith("fr")) {
      setLangState("en");
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (next: Lang) => {
    setLangState(next);
    localStorage.setItem(LANG_STORAGE_KEY, next);
  };

  return (
    <LangContext.Provider value={{ lang, setLang }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}
