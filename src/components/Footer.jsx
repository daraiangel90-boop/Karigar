import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function Footer() {
  const { t } = useTranslation()
  return (
    <footer className="mx-auto max-w-2xl p-4 text-center text-xs text-gray-500">
      <Link to="/privacy" className="underline">{t('footer.privacy')}</Link>
      {' · '}
      <Link to="/delete-account" className="underline">{t('footer.deleteAccount')}</Link>
    </footer>
  )
}