import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './en.json'
import ne from './ne.json'

function savedLanguage() {
  try {
    return localStorage.getItem('lang') || 'en'
  } catch {
    return 'en'
  }
}

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ne: { translation: ne } },
  lng: savedLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

document.documentElement.lang = i18n.language

i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng
  try {
    localStorage.setItem('lang', lng)
  } catch {
    // storage unavailable, ignore
  }
})

export default i18n