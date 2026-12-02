// ============================================================
// LanguageToggle — Compact EN / हिन्दी switcher pill
// ============================================================
import { useLanguage } from '@/app/LanguageProvider'

export default function LanguageToggle() {
  const { lang, toggleLang } = useLanguage()

  return (
    <button
      type="button"
      className="btn btn-secondary btn-sm wm-lang-toggle"
      onClick={toggleLang}
      aria-label={lang === 'en' ? 'Switch language to Hindi' : 'Switch language to English'}
      title={lang === 'en' ? 'हिन्दी में बदलें' : 'Switch to English'}
    >
      <span className={lang === 'en' ? 'is-active-lang' : ''}>EN</span>
      <span aria-hidden="true" style={{ opacity: 0.45 }}>/</span>
      <span className={lang === 'hi' ? 'is-active-lang' : ''}>हिं</span>
    </button>
  )
}

