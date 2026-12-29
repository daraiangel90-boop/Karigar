import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import Avatar from './Avatar'

const BUCKET = 'provider-photos'
const MAX_ORIGINAL = 15 * 1024 * 1024

// shrink to at most 800 px and re-save as JPEG (this also drops hidden metadata)
async function toJpeg(file, maxSide = 800) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const w = Math.round(bitmap.width * scale)
  const h = Math.round(bitmap.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d').drawImage(bitmap, 0, 0, w, h)
  if (bitmap.close) bitmap.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Could not process image'))),
      'image/jpeg',
      0.8
    )
  )
}

function pathFromUrl(url) {
  const marker = `/${BUCKET}/`
  const i = url ? url.indexOf(marker) : -1
  return i === -1 ? null : url.slice(i + marker.length)
}

export default function PhotoUpload({ listing, onChange }) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const input = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  async function saveUrl(photoUrl) {
    const { data, error } = await supabase
      .from('providers')
      .update({ photo_url: photoUrl })
      .eq('id', listing.id)
      .select()
      .single()
    if (error) throw error
    return data
  }

  async function deleteFile(url) {
    const old = pathFromUrl(url)
    if (old) await supabase.storage.from(BUCKET).remove([old])
  }

  async function onPick(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError(null)
    if (!file.type.startsWith('image/')) {
      setError(t('photo.notImage'))
      return
    }
    if (file.size > MAX_ORIGINAL) {
      setError(t('photo.tooBig'))
      return
    }

    setBusy(true)
    try {
      const blob = await toJpeg(file)
      const path = `${user.id}/${Date.now()}.jpg`
      const up = await supabase.storage
        .from(BUCKET)
        .upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' })
      if (up.error) throw up.error

      const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path)
      const oldUrl = listing.photo_url
      const updated = await saveUrl(pub.publicUrl)
      onChange(updated)
      await deleteFile(oldUrl)
    } catch (err) {
      console.error(err)
      setError(`${t('photo.failed')} (${err?.message || err})`)
    } finally {
      setBusy(false)
    }
  }

  async function onRemove() {
    setError(null)
    setBusy(true)
    try {
      const oldUrl = listing.photo_url
      const updated = await saveUrl(null)
      onChange(updated)
      await deleteFile(oldUrl)
    }catch (err) {
      console.error(err)
      setError(`${t('photo.failed')} (${err?.message || err})`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-2 rounded-lg border border-gray-200 p-3 text-sm">
      <b>{t('photo.title')}</b>
      <div className="flex items-center gap-3">
        <Avatar name={listing.full_name} url={listing.photo_url} size={72} />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => input.current?.click()}
            className="rounded-lg bg-blue-600 px-3 py-2 text-white disabled:opacity-50"
          >
            {busy ? t('photo.uploading') : listing.photo_url ? t('photo.change') : t('photo.choose')}
          </button>
          {listing.photo_url && (
            <button
              type="button"
              disabled={busy}
              onClick={onRemove}
              className="rounded-lg border border-gray-300 px-3 py-2 disabled:opacity-50"
            >
              {t('photo.remove')}
            </button>
          )}
        </div>
      </div>
      <input ref={input} type="file" accept="image/*" onChange={onPick} className="hidden" />
      <p className="text-xs text-gray-500">{t('photo.hint')}</p>
      {error && <p className="text-red-600">{error}</p>}
    </div>
  )
}