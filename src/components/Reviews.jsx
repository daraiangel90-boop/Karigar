import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

function Stars({ value }) {
  return <span className="text-yellow-500">{'★'.repeat(value)}{'☆'.repeat(5 - value)}</span>
}

export default function Reviews({ providerId }) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const [reviews, setReviews] = useState([])
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [message, setMessage] = useState(null)

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('reviews')
      .select('id, user_id, reviewer_name, rating, comment, created_at')
      .eq('provider_id', providerId)
      .order('created_at', { ascending: false })
    if (error) setError(error.message)
    else setReviews(data)
  }, [providerId])

  useEffect(() => {
    load()
  }, [load])

  async function submit(e) {
    e.preventDefault()
    setError(null)
    setMessage(null)
    setBusy(true)
    const { error } = await supabase.from('reviews').insert({
      provider_id: providerId,
      user_id: user.id,
      rating: Number(rating),
      comment: comment.trim() || null,
    })
    setBusy(false)
    if (error) {
      if (error.code === '23505') setError(t('reviews.alreadyReviewed'))
      else if (error.code === '42501') setError(t('reviews.cannotReview'))
      else setError(error.message)
    } else {
      setComment('')
      setRating(5)
      setMessage(t('reviews.thanks'))
      load()
    }
  }

  async function removeReview(id) {
    if (!window.confirm(t('reviews.deleteConfirm'))) return
    const { error } = await supabase.from('reviews').delete().eq('id', id)
    if (error) setError(error.message)
    else load()
  }

  async function report(id) {
    const reason = window.prompt(t('reviews.reportPrompt'))
    if (!reason || !reason.trim()) return
    setError(null)
    const { error } = await supabase.from('reports').insert({
      review_id: id,
      reporter_id: user.id,
      reason: reason.trim().slice(0, 300),
    })
    if (error) setError(error.code === '23505' ? t('reviews.reportDup') : error.message)
    else setMessage(t('reviews.reportSent'))
  }

  const average = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null

  return (
    <div className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="font-bold">
        {t('reviews.title')}{' '}
        {average && <span className="font-normal text-gray-600">· {average} ★ ({reviews.length})</span>}
      </h2>

      {error && <p className="mt-2 text-red-600">{error}</p>}
      {message && <p className="mt-2 text-green-700">{message}</p>}

      {reviews.length === 0 && <p className="mt-2 text-sm text-gray-500">{t('reviews.none')}</p>}
      <ul className="mt-3 space-y-3">
        {reviews.map((r) => (
          <li key={r.id} className="border-b pb-3 text-sm last:border-0">
            <div className="flex items-center justify-between">
              <span><b>{r.reviewer_name}</b> <Stars value={r.rating} /></span>
              <span className="text-xs text-gray-400">{new Date(r.created_at).toLocaleDateString()}</span>
            </div>
            {r.comment && <p className="mt-1">{r.comment}</p>}
            {user && (
              <div className="mt-1 text-xs">
                {user.id === r.user_id ? (
                  <button onClick={() => removeReview(r.id)} className="text-red-600">
                    {t('reviews.delete')}
                  </button>
                ) : (
                  <button onClick={() => report(r.id)} className="text-gray-500">
                    {t('reviews.report')}
                  </button>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>

      {user ? (
        <form onSubmit={submit} className="mt-4 space-y-2">
          <select className="w-full rounded-lg border border-gray-300 p-3" value={rating}
            onChange={(e) => setRating(e.target.value)}>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{'★'.repeat(n)} ({n})</option>
            ))}
          </select>
          <textarea className="w-full rounded-lg border border-gray-300 p-3" rows="2" maxLength={500}
            placeholder={t('reviews.placeholder')}
            value={comment} onChange={(e) => setComment(e.target.value)} />
          <button disabled={busy} className="w-full rounded-lg bg-blue-600 p-3 text-white disabled:opacity-50">
            {busy ? t('common.pleaseWait') : t('reviews.submit')}
          </button>
        </form>
      ) : (
        <p className="mt-4 text-sm">
          <Link to="/login" className="text-blue-600">{t('reviews.loginToReview')}</Link>
        </p>
      )}
    </div>
  )
}