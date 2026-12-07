'use client'

import React, { useRef, useState } from 'react'
import { Upload, Cloud, AlertCircle, Link2 } from 'lucide-react'
import { MediaFolder, uploadAdminMedia } from '@/lib/services/mediaUploadService'

interface ImageDropzoneFieldProps {
  label: string
  value: string
  onChange: (url: string) => void
  folder: MediaFolder
  placeholder?: string
}

export default function ImageDropzoneField({
  label,
  value,
  onChange,
  folder,
  placeholder = 'https://... or /images/...',
}: ImageDropzoneFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [storageMode, setStorageMode] = useState<'supabase-storage' | 'inline-webp' | null>(null)
  const [showUrlField, setShowUrlField] = useState(false)

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setError(null)
    setIsUploading(true)
    try {
      const result = await uploadAdminMedia(files[0], folder)
      onChange(result.url)
      setStorageMode(result.storage)
    } catch (err: any) {
      setError(err?.message || 'Image upload failed.')
    } finally {
      setIsUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="font-semibold text-slate-700 text-xs">{label}</label>
        <button
          type="button"
          onClick={() => setShowUrlField((v) => !v)}
          className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 inline-flex items-center gap-1 cursor-pointer"
        >
          <Link2 className="w-3 h-3" />
          <span>{showUrlField ? 'Hide URL input' : 'Or paste URL'}</span>
        </button>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setIsDragging(false)
          handleFiles(e.dataTransfer.files)
        }}
        onClick={() => inputRef.current?.click()}
        className={`p-3 rounded-xl border-2 border-dashed transition-all cursor-pointer flex items-center gap-3 ${
          isDragging
            ? 'border-[#0E3231] bg-emerald-50/70'
            : 'border-slate-300 bg-slate-50/80 hover:border-slate-400 hover:bg-slate-100/70'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />

        {value ? (
          <img
            src={value}
            alt={label}
            className="w-14 h-14 rounded-lg object-cover border border-slate-200 bg-white shrink-0"
          />
        ) : (
          <div className="w-14 h-14 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
            <Upload className="w-5 h-5" />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <p className="font-bold text-slate-900 text-xs">
            {isUploading
              ? 'Optimizing & uploading to cloud storage...'
              : 'Drop image here or click to upload'}
          </p>
          <p className="text-[11px] text-slate-500 truncate mt-0.5">
            JPEG, PNG or WebP (max 6MB) · Auto-optimized to WebP
          </p>
          {storageMode && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 mt-1">
              <Cloud className="w-3 h-3" />
              {storageMode === 'supabase-storage'
                ? 'Stored in Supabase Cloud Storage'
                : 'Compressed & ready (Cloud bucket optional)'}
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {showUrlField && (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#0E3231]"
        />
      )}
    </div>
  )
}
