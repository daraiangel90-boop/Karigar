import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CONTACT_EMAIL } from '../config/contact'

export default function DeleteAccountInfo() {
  const { t } = useTranslation()
  return (
    <div className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
      <h1 className="text-xl font-bold">{t('deleteInfo.title')}</h1>
      <ol className="list-decimal space-y-1 pl-5">
        <li><Link to="/login" className="text-blue-600">{t('deleteInfo.step1')}</Link></li>
        <li><Link to="/account" className="text-blue-600">{t('deleteInfo.step2')}</Link></li>
        <li>{t('deleteInfo.step3')}</li>
      </ol>
      <p>{t('deleteInfo.removes')}</p>
      <p>{t('deleteInfo.help', { email: CONTACT_EMAIL })}</p>
    </div>
  )
}