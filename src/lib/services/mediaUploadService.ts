import { createClient } from '@/lib/supabase/client'

export type MediaFolder = 'products' | 'categories' | 'notes' | 'cms' | 'reels'

export interface UploadedMediaResult {
  url: string
  storage: 'supabase-storage' | 'inline-webp'
  fileName: string
}

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const STORAGE_BUCKET = 'store-media'

function compressImageToWebP(
  file: File,
  maxDim = 1200,
  quality = 0.85
): Promise<{ blob: Blob; dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error(`Could not read "${file.name}".`))
    reader.onload = () => {
      const rawUrl = reader.result as string
      const img = new window.Image()
      img.onerror = () => reject(new Error(`Invalid image data in "${file.name}".`))
      img.onload = () => {
        let w = img.width
        let h = img.height
        if (w > maxDim || h > maxDim) {
          if (w >= h) {
            h = Math.round((h * maxDim) / w)
            w = maxDim
          } else {
            w = Math.round((w * maxDim) / h)
            h = maxDim
          }
        }
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Canvas context unavailable for image optimization.'))
          return
        }
        ctx.drawImage(img, 0, 0, w, h)
        const dataUrl = canvas.toDataURL('image/webp', quality)
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve({ blob, dataUrl })
            } else {
              fetch(dataUrl)
                .then((r) => r.blob())
                .then((b) => resolve({ blob: b, dataUrl }))
                .catch(reject)
            }
          },
          'image/webp',
          quality
        )
      }
      img.src = rawUrl
    }
    reader.readAsDataURL(file)
  })
}

export async function uploadAdminMedia(
  file: File,
  folder: MediaFolder
): Promise<UploadedMediaResult> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error(`Unsupported format "${file.name}". Allowed formats: JPEG, PNG, WebP.`)
  }
  if (file.size > 6 * 1024 * 1024) {
    throw new Error(`"${file.name}" exceeds the 6MB limit. Please choose a smaller image.`)
  }

  const { blob, dataUrl } = await compressImageToWebP(file)
  const safeBase =
    file.name
      .replace(/\.[^/.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 40) || 'image'
  const filePath = `${folder}/${safeBase}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.webp`

  try {
    const supabase = createClient()
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, blob, {
        contentType: 'image/webp',
        cacheControl: '31536000',
        upsert: true,
      })

    if (!error && data?.path) {
      const { data: pub } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(data.path)
      if (pub?.publicUrl) {
        return {
          url: pub.publicUrl,
          storage: 'supabase-storage',
          fileName: file.name,
        }
      }
    }
  } catch {
    // Graceful inline WebP fallback if storage bucket hasn't been created in Supabase yet
  }

  return {
    url: dataUrl,
    storage: 'inline-webp',
    fileName: file.name,
  }
}

const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm']

export async function uploadAdminVideo(file: File): Promise<{
  url: string
  storage: 'supabase-storage' | 'inline-video'
  fileName: string
}> {
  if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
    throw new Error(`Unsupported video format "${file.name}". Allowed formats: MP4, WebM.`)
  }
  if (file.size > 30 * 1024 * 1024) {
    throw new Error(`"${file.name}" exceeds 30MB limit. Use an Instagram/YouTube Reel embed URL or smaller clip.`)
  }

  const ext = file.type === 'video/webm' ? 'webm' : 'mp4'
  const safeBase =
    file.name
      .replace(/\.[^/.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 40) || 'reel'
  const filePath = `reels/${safeBase}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.${ext}`

  try {
    const supabase = createClient()
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, file, {
        contentType: file.type,
        cacheControl: '31536000',
        upsert: true,
      })

    if (!error && data?.path) {
      const { data: pub } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(data.path)
      if (pub?.publicUrl) {
        return {
          url: pub.publicUrl,
          storage: 'supabase-storage',
          fileName: file.name,
        }
      }
    }
  } catch {
    // Fallback below if storage bucket hasn't been created
  }

  if (file.size <= 3.5 * 1024 * 1024) {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const r = new FileReader()
      r.onload = () => resolve(r.result as string)
      r.onerror = () => reject(new Error('Could not read video file.'))
      r.readAsDataURL(file)
    })
    return { url: dataUrl, storage: 'inline-video', fileName: file.name }
  }

  throw new Error(
    'Supabase Cloud Storage bucket "store-media" is not provisioned yet for large videos. Run supabase_schema.sql in Supabase SQL Editor or paste a Reel / MP4 URL.'
  )
}
