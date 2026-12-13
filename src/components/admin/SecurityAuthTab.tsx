'use client'

import React, { useState, useEffect } from 'react'
import { KeyRound, ShieldCheck, Clock, Lock, CheckCircle2, AlertCircle, LogOut } from 'lucide-react'
import { StoreSettings, saveStoredSettings } from '@/lib/services/storeService'
import { useAuth } from '@/context/AuthContext'

interface SecurityAuthTabProps {
  storeSettings: StoreSettings
  onSettingsUpdated: (updated: StoreSettings) => void
  onForceLockSession: () => void
  sessionDeadlineMs: number | null
}

export default function SecurityAuthTab({
  storeSettings,
  onSettingsUpdated,
  onForceLockSession,
  sessionDeadlineMs,
}: SecurityAuthTabProps) {
  const { updatePassword, signInWithPassword, user } = useAuth()
  const [secondsRemaining, setSecondsRemaining] = useState<number | null>(() =>
    sessionDeadlineMs ? Math.max(0, Math.ceil((sessionDeadlineMs - Date.now()) / 1000)) : null
  )

  // Local countdown tick strictly inside Security tab so dashboard doesn't re-render every second
  useEffect(() => {
    if (!sessionDeadlineMs) {
      setSecondsRemaining(null)
      return
    }
    const syncRemaining = () => {
      setSecondsRemaining(Math.max(0, Math.ceil((sessionDeadlineMs - Date.now()) / 1000)))
    }
    syncRemaining()
    const timer = setInterval(syncRemaining, 1000)
    return () => clearInterval(timer)
  }, [sessionDeadlineMs])

  // Password Change state
  const [currentPass, setCurrentPass] = useState('')
  const [newPass, setNewPass] = useState('')
  const [confirmPass, setConfirmPass] = useState('')
  const [passLoading, setPassLoading] = useState(false)
  const [passError, setPassError] = useState<string | null>(null)
  const [passSuccess, setPassSuccess] = useState<string | null>(null)

  // Timeout control state
  const [timeoutMinutes, setTimeoutMinutes] = useState<number>(
    storeSettings.adminSessionTimeoutMinutes ?? 30
  )
  const [timeoutSaved, setTimeoutSaved] = useState(false)

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setPassError(null)
    setPassSuccess(null)

    if (newPass.length < 8) {
      setPassError('New administrator password must be at least 8 characters long.')
      return
    }
    if (newPass !== confirmPass) {
      setPassError('New password and confirmation do not match.')
      return
    }

    setPassLoading(true)
    try {
      if (!user || !user.email) {
        setPassError('Authenticated Supabase administrator session required to change password.')
        setPassLoading(false)
        return
      }

      // Verify current password with Supabase Auth before changing
      const { error: verifyErr } = await signInWithPassword(user.email, currentPass)
      if (verifyErr) {
        setPassError('Current password is incorrect.')
        setPassLoading(false)
        return
      }

      const { error } = await updatePassword(newPass)
      if (error) {
        setPassError(error.message || 'Could not update password via Supabase Auth.')
        setPassLoading(false)
        return
      }
      setPassSuccess('Supabase Administrator password updated successfully!')
      setCurrentPass('')
      setNewPass('')
      setConfirmPass('')
    } catch (err: any) {
      setPassError(err.message || 'Password update failed.')
    } finally {
      setPassLoading(false)
    }
  }

  const handleSaveTimeout = async (e: React.FormEvent) => {
    e.preventDefault()
    const updated = await saveStoredSettings({ adminSessionTimeoutMinutes: timeoutMinutes })
    onSettingsUpdated(updated)
    setTimeoutSaved(true)
    setTimeout(() => setTimeoutSaved(false), 3000)
  }

  const formatRemaining = (sec: number | null) => {
    if (sec === null) return 'Disabled (No Auto-Lock)'
    const mins = Math.floor(sec / 60)
    const rem = sec % 60
    return `${mins}m ${rem.toString().padStart(2, '0')}s remaining`
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Security &amp; Administrator Authentication</h2>
        <p className="text-xs text-slate-500">
          Manage your administrator password, configure automatic idle session timeout locks, and enforce access policies.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        {/* ── 1. CHANGE PASSWORD FORM ── */}
        <form onSubmit={handleChangePassword} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <KeyRound className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Change Administrator Password</h3>
              <p className="text-[11px] text-slate-500">
                Account: {user?.email || 'Authenticated Supabase Admin'}
              </p>
            </div>
          </div>

          {passError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{passError}</span>
            </div>
          )}

          {passSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{passSuccess}</span>
            </div>
          )}

          <div>
            <label className="font-bold text-slate-700 block mb-1">Current Password</label>
            <input
              type="password"
              required
              value={currentPass}
              onChange={(e) => setCurrentPass(e.target.value)}
              placeholder="Enter current password"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">New Password (Min 8 Characters)</label>
            <input
              type="password"
              required
              minLength={8}
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="Enter strong new password"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Confirm New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              placeholder="Re-enter new password"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 outline-none focus:border-[#0E3231]"
            />
          </div>

          <button
            type="submit"
            disabled={passLoading}
            className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer transition-colors disabled:opacity-50"
          >
            {passLoading ? 'Updating Password...' : 'Update Administrator Password'}
          </button>
        </form>

        {/* ── 2. ADMIN SESSION TIMEOUT CONTROL ── */}
        <form onSubmit={handleSaveTimeout} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                <Clock className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Idle Session Timeout Control</h3>
                <p className="text-[11px] text-slate-500">
                  Automatically locks the Admin Portal if no mouse/keyboard activity is detected.
                </p>
              </div>
            </div>

            {timeoutSaved && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Session timeout updated &amp; active immediately!</span>
              </div>
            )}

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">
                Live Session Timer
              </span>
              <span className="text-sm font-black text-[#0E3231] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                {formatRemaining(secondsRemaining)}
              </span>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Auto-Lock Inactivity Window</label>
              <select
                value={timeoutMinutes}
                onChange={(e) => setTimeoutMinutes(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 font-bold outline-none cursor-pointer"
              >
                <option value={5}>5 Minutes (Strict Vault Security)</option>
                <option value={15}>15 Minutes (Recommended)</option>
                <option value={30}>30 Minutes (Standard Workday)</option>
                <option value={60}>1 Hour</option>
                <option value={240}>4 Hours</option>
                <option value={0}>Never Auto-Lock (Disabled)</option>
              </select>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0E3231] hover:bg-[#174E4C] text-[#F0E2C8] font-bold cursor-pointer transition-colors"
            >
              Save Session Timeout Rule
            </button>
            <button
              type="button"
              onClick={onForceLockSession}
              className="w-full py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Lock Admin Session Immediately</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
