import { useMemo } from 'react'
import { translations, Language } from '../locales/translations'

export const useTranslation = () => {
  const language: Language = useMemo(() => {
    // 브라우저 언어 감지
    const browserLang = navigator.language.toLowerCase()

    // 한국어면 'ko', 그 외는 'en'
    if (browserLang.startsWith('ko')) {
      return 'ko'
    }
    return 'en'
  }, [])

  const t = translations[language]

  return { t, language }
}
