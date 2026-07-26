"use client"

import * as React from "react"
import ar from "@/lib/i18n/ar.json"
import en from "@/lib/i18n/en.json"

export type Language = "ar" | "en"

type Messages = typeof en
type TranslationKey = keyof Messages
type Vars = Record<string, string | number>

type LanguageContextValue = {
  language: Language
  dir: "rtl" | "ltr"
  setLanguage: (language: Language) => void
  toggleLanguage: () => void
  t: (key: TranslationKey, vars?: Vars) => string
}

const STORAGE_KEY = "fplid-language"
const dictionaries: Record<Language, Partial<Record<TranslationKey, string>>> = { ar, en }

const LanguageContext = React.createContext<LanguageContextValue>({
  language: "ar",
  dir: "rtl",
  setLanguage: () => {},
  toggleLanguage: () => {},
  t: (key) => en[key] ?? String(key),
})

const bootstrapScript = `
(function(){
  try {
    var stored = localStorage.getItem("${STORAGE_KEY}");
    var lang = stored === "en" || stored === "ar" ? stored : "ar";
    var root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    root.classList.toggle("lang-ar", lang === "ar");
    root.classList.toggle("lang-en", lang === "en");
  } catch (e) {}
})();
`

function format(template: string, vars?: Vars) {
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (_match, key: string) => String(vars[key] ?? `{${key}}`))
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = React.useState<Language>("ar")

  React.useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === "en" || stored === "ar") setLanguageState(stored)
  }, [])

  React.useEffect(() => {
    const root = document.documentElement
    root.lang = language
    root.dir = language === "ar" ? "rtl" : "ltr"
    root.classList.toggle("lang-ar", language === "ar")
    root.classList.toggle("lang-en", language === "en")
    try {
      window.localStorage.setItem(STORAGE_KEY, language)
    } catch {
      // ignore write failures
    }
  }, [language])

  const value = React.useMemo<LanguageContextValue>(() => {
    const dir = language === "ar" ? "rtl" : "ltr"
    return {
      language,
      dir,
      setLanguage: setLanguageState,
      toggleLanguage: () => setLanguageState((current) => (current === "ar" ? "en" : "ar")),
      t: (key, vars) => {
        const fallbackLanguage = language === "ar" ? "en" : "ar"
        const template = dictionaries[language][key] ?? dictionaries[fallbackLanguage][key] ?? String(key)
        return format(template, vars)
      },
    }
  }, [language])

  return (
    <LanguageContext.Provider value={value}>
      <script dangerouslySetInnerHTML={{ __html: bootstrapScript }} />
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return React.useContext(LanguageContext)
}
