'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  Sparkles,
  Lock,
  Mail,
  User as UserIcon,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Crown,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Flame,
  Award,
  Clock,
  Compass,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ThemeToggle } from '@/components/ThemeToggle'
import {
  getStoredSettings,
  DEFAULT_STORE_SETTINGS,
  StoreSettings,
} from '@/lib/services/storeService'

interface AuthPageContentProps {
  initialMode?: 'signin' | 'signup'
}

export default function AuthPageContent({ initialMode = 'signin' }: AuthPageContentProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const {
    user,
    signInWithGoogle,
    signInWithPassword,
    signUpWithEmail,
    resetPasswordForEmail,
    isConfigured,
  } = useAuth()

  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>(initialMode)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS)

  useEffect(() => {
    getStoredSettings().then(setStoreSettings)
    const onSettingsUpdate = (e: CustomEvent<StoreSettings>) => {
      if (e.detail) setStoreSettings(e.detail)
    }
    window.addEventListener('tsm-settings-updated' as any, onSettingsUpdate)
    return () => window.removeEventListener('tsm-settings-updated' as any, onSettingsUpdate)
  }, [])

  // Interactive Parallax mouse tracking
  const containerRef = useRef<HTMLDivElement>(null)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0, normalizedX: 0, normalizedY: 0 })

  // Handle URL errors or params
  useEffect(() => {
    const error = searchParams.get('error')
    if (error === 'auth_callback_failed') {
      setErrorMsg('Authentication redirect failed. Please try signing in again.')
    }
  }, [searchParams])

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      const next = searchParams.get('next') || '/'
      router.push(next)
    }
  }, [user, router, searchParams])

  // Mouse move parallax listener
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const normalizedX = (x / rect.width - 0.5) * 2 // -1 to 1
      const normalizedY = (y / rect.height - 0.5) * 2 // -1 to 1
      setMousePos({ x, y, normalizedX, normalizedY })
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  // Google OAuth Login
  const handleGoogleSignIn = async () => {
    try {
      setLoading(true)
      setErrorMsg(null)
      const next = searchParams.get('next') || '/'
      const origin = typeof window !== 'undefined' ? window.location.origin : ''
      const redirectUrl = `${origin}/auth/callback?next=${encodeURIComponent(next)}`

      const { error } = await signInWithGoogle(redirectUrl)
      if (error) {
        if (!isConfigured) {
          setErrorMsg('Supabase API keys are not configured yet. Please update your .env.local file.')
        } else {
          setErrorMsg(error.message || 'Google sign-in failed. Please verify Supabase OAuth provider.')
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred during Google sign-in.')
    } finally {
      setLoading(false)
    }
  }

  // Form Submit (Sign In / Sign Up / Reset)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setSuccessMsg(null)

    if (!email) {
      setErrorMsg('Please enter your email address.')
      return
    }

    if (mode === 'forgot') {
      setLoading(true)
      const { error } = await resetPasswordForEmail(email)
      setLoading(false)
      if (error) {
        setErrorMsg(error.message || 'Unable to send password reset email.')
      } else {
        setSuccessMsg('Password reset instructions have been sent to your email.')
      }
      return
    }

    if (!password || password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.')
      return
    }

    setLoading(true)
    if (mode === 'signup') {
      const { error } = await signUpWithEmail(email, password, fullName)
      setLoading(false)
      if (error) {
        if (!isConfigured) {
          setErrorMsg('Supabase is not configured yet. Please add your credentials to .env.local.')
        } else {
          setErrorMsg(error.message || 'Sign up failed. Please check your credentials.')
        }
      } else {
        setSuccessMsg('VIP Account created successfully! Please check your email inbox to confirm your account.')
      }
    } else {
      const { error } = await signInWithPassword(email, password)
      setLoading(false)
      if (error) {
        if (!isConfigured) {
          setErrorMsg('Supabase is not configured yet. Please add your credentials to .env.local.')
        } else {
          setErrorMsg(error.message || 'Invalid email or password.')
        }
      } else {
        setSuccessMsg('Signed in successfully! Redirecting...')
        const next = searchParams.get('next') || '/'
        setTimeout(() => {
          router.push(next)
        }, 800)
      }
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative min-h-screen w-full bg-background text-foreground flex flex-col justify-between overflow-hidden select-none selection:bg-[#C8AD77]/30 font-sans-brand"
    >
      {/* ════════════ PARALLAX ATMOSPHERIC LAYERS ════════════ */}
      
      {/* Layer 1: Dynamic Cursor Aura & Ambient Glow */}
      <div
        className="pointer-events-none absolute -inset-[200px] opacity-40 dark:opacity-30 blur-[130px] transition-transform duration-700 ease-out"
        style={{
          transform: `translate(${mousePos.normalizedX * 40}px, ${mousePos.normalizedY * 40}px)`,
          background: `radial-gradient(circle 600px at ${mousePos.x || 600}px ${
            mousePos.y || 400
          }px, rgba(200, 173, 119, 0.35), transparent 70%)`,
        }}
      />

      {/* Layer 2: Subtle Luxury Grid Pattern */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(200, 173, 119,0.12)_1px,transparent_1px)] [background-size:32px_32px] opacity-40" />

      {/* ════════════ TOP LUXURY HEADER ════════════ */}
      <header className="relative z-30 w-full max-w-[1500px] mx-auto px-4 sm:px-8 py-5 sm:py-6 flex items-center justify-between">
        {/* Brand Logo Link */}
        <Link href="/" className="flex items-center gap-2 group cursor-pointer">
          <img
            src={storeSettings.logoLightUrl || '/images/logo.png'}
            alt="The Scent Maverick"
            className="h-9 sm:h-12 w-auto object-contain dark:hidden transition-transform duration-300 group-hover:scale-105"
          />
          <img
            src={storeSettings.logoDarkUrl || '/images/logo-dark.png'}
            alt="The Scent Maverick"
            className="h-9 sm:h-12 w-auto object-contain hidden dark:block transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        {/* Top Right Controls */}
        <div className="flex items-center gap-3 sm:gap-4">
          <ThemeToggle />
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground bg-foreground/[0.04] hover:bg-foreground/[0.08] border border-[#C8AD77]/30 hover:border-[#C8AD77] px-3.5 sm:px-4 py-2 rounded-full transition-all duration-300 shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Return to Vault</span>
            <span className="sm:hidden">Store</span>
          </Link>
        </div>
      </header>

      {/* ════════════ MAIN PARALLAX STAGE ════════════ */}
      <main className="relative z-20 flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 flex items-center justify-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* ── LEFT COLUMN: 3D PARALLAX LUXURY SHOWCASE (5 Cols Desktop) ── */}
          <div className="hidden lg:flex lg:col-span-5 flex-col justify-between h-[640px] p-8 rounded-3xl bg-gradient-to-b from-card via-card/90 to-secondary/80 border border-[#C8AD77]/35 shadow-2xl relative overflow-hidden group">
            
            {/* Ambient Interior Glow */}
            <div
              className="absolute top-1/4 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-[#C8AD77]/15 blur-3xl pointer-events-none transition-transform duration-500"
              style={{
                transform: `translate(${mousePos.normalizedX * -30}px, ${mousePos.normalizedY * -30}px)`,
              }}
            />

            {/* Top Badge & Society Title */}
            <div className="relative z-10 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full gold-badge text-[10px] uppercase font-extrabold tracking-widest shadow-sm">
                <Crown className="w-3.5 h-3.5 text-[#C8AD77]" />
                <span>The Scent Society</span>
              </div>
              <h2 className="font-display text-3xl font-extrabold text-foreground leading-tight">
                Unlock Private <br />
                <span className="gold-text">Olfactive Allocations</span>
              </h2>
              <p className="text-xs text-muted-foreground leading-relaxed max-w-sm">
                Join India&apos;s most discerning circle of niche perfume connoisseurs. Direct Dubai & Paris vault access with zero middleman dilution.
              </p>
            </div>

            {/* 3D Floating Perfume Bottle with Parallax Physics */}
            <div
              className="relative z-10 my-auto w-full h-64 flex items-center justify-center transition-transform duration-500 ease-out"
              style={{
                transform: `translate(${mousePos.normalizedX * -25}px, ${
                  mousePos.normalizedY * -20
                }px) rotateY(${mousePos.normalizedX * 10}deg) rotateX(${
                  mousePos.normalizedY * -10
                }deg)`,
                perspective: '1000px',
              }}
            >
              {/* Bottle Shadow Glow */}
              <div className="absolute bottom-4 w-44 h-8 bg-black/60 dark:bg-black/80 blur-xl rounded-full" />
              
              <Image
                src="/images/products/nocturno.webp"
                alt="Nocturno Extrait Luxury Fragrance"
                width={240}
                height={280}
                priority
                className="object-contain max-h-56 w-auto drop-shadow-[0_20px_40px_rgba(0,0,0,0.85)] filter animate-gravity-bob"
              />

              {/* Parallax Floating Note Tag 1 */}
              <div
                className="absolute -top-2 -left-2 px-3 py-1.5 rounded-2xl bg-card/90 backdrop-blur-md border border-[#C8AD77]/40 shadow-xl text-[10px] font-bold text-foreground flex items-center gap-1.5 transition-transform duration-700"
                style={{
                  transform: `translate(${mousePos.normalizedX * 35}px, ${
                    mousePos.normalizedY * 30
                  }px)`,
                }}
              >
                <Flame className="w-3.5 h-3.5 text-[#C8AD77]" />
                <span>Aged Cambodian Oud</span>
              </div>

              {/* Parallax Floating Note Tag 2 */}
              <div
                className="absolute bottom-6 -right-2 px-3 py-1.5 rounded-2xl bg-card/90 backdrop-blur-md border border-[#C8AD77]/40 shadow-xl text-[10px] font-bold text-foreground flex items-center gap-1.5 transition-transform duration-700"
                style={{
                  transform: `translate(${mousePos.normalizedX * -40}px, ${
                    mousePos.normalizedY * -35
                  }px)`,
                }}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#C8AD77]" />
                <span>Bourbon Vanilla</span>
              </div>
            </div>

            {/* Bottom 3 Society Privileges */}
            <div className="relative z-10 pt-4 border-t border-[#C8AD77]/20 grid grid-cols-3 gap-2 text-center">
              <div className="p-2 rounded-xl bg-foreground/[0.02] border border-[#E5DFD3] dark:border-white/[0.04]">
                <Award className="w-3.5 h-3.5 text-[#C8AD77] mx-auto mb-1" />
                <span className="text-[9px] font-extrabold uppercase text-foreground block">100% Sealed</span>
                <span className="text-[8px] text-muted-foreground">Original Bottles</span>
              </div>
              <div className="p-2 rounded-xl bg-foreground/[0.02] border border-[#E5DFD3] dark:border-white/[0.04]">
                <Clock className="w-3.5 h-3.5 text-[#C8AD77] mx-auto mb-1" />
                <span className="text-[9px] font-extrabold uppercase text-foreground block">Early Drops</span>
                <span className="text-[8px] text-muted-foreground">VIP Priority</span>
              </div>
              <div className="p-2 rounded-xl bg-foreground/[0.02] border border-[#E5DFD3] dark:border-white/[0.04]">
                <Compass className="w-3.5 h-3.5 text-[#C8AD77] mx-auto mb-1" />
                <span className="text-[9px] font-extrabold uppercase text-foreground block">Olfactive Desk</span>
                <span className="text-[8px] text-muted-foreground">1-on-1 Advice</span>
              </div>
            </div>
          </div>

          {/* ── RIGHT COLUMN: GLASSMORPHIC AUTHENTICATION CONSOLE (7 Cols Desktop) ── */}
          <div className="lg:col-span-7 flex justify-center w-full">
            <div
              className="w-full max-w-lg p-6 sm:p-10 rounded-3xl bg-card/95 backdrop-blur-xl border border-[#C8AD77]/35 shadow-[0_20px_70px_rgba(0,0,0,0.4)] transition-all duration-300 relative overflow-hidden"
              style={{
                transform: `perspective(1000px) rotateY(${mousePos.normalizedX * -2}deg) rotateX(${
                  mousePos.normalizedY * 2
                }deg)`,
              }}
            >
              {/* Subtle top golden light strip */}
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#C8AD77] to-transparent" />

              {/* Mode Switcher Tabs */}
              <div className="flex p-1 rounded-2xl bg-secondary border border-[#C8AD77]/25 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin')
                    setErrorMsg(null)
                    setSuccessMsg(null)
                  }}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                    mode === 'signin'
                      ? 'gold-button shadow-md'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup')
                    setErrorMsg(null)
                    setSuccessMsg(null)
                  }}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                    mode === 'signup'
                      ? 'gold-button shadow-md'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Create Account
                </button>
              </div>

              {/* Form Header */}
              <div className="space-y-1.5 mb-6 text-left">
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground">
                  {mode === 'signin' && 'Welcome Back'}
                  {mode === 'signup' && 'Join The Scent Society'}
                  {mode === 'forgot' && 'Reset Access Password'}
                </h1>
                <p className="text-xs text-muted-foreground">
                  {mode === 'signin' && 'Enter your credentials to unlock your collector vault.'}
                  {mode === 'signup' && 'Create your membership for complimentary express air shipping & rare batch alerts.'}
                  {mode === 'forgot' && 'Provide your registered email to receive a recovery link.'}
                </p>
              </div>

              {/* Alert Feedback Messages */}
              {errorMsg && (
                <div className="mb-4 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-start gap-2.5 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="leading-snug">{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="mb-4 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-start gap-2.5 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="leading-snug">{successMsg}</span>
                </div>
              )}

              {/* Google OAuth Single-Click Action Button */}
              {mode !== 'forgot' && (
                <div className="space-y-4 mb-6">
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={loading}
                    className="w-full py-3 px-4 rounded-2xl bg-foreground/[0.04] hover:bg-foreground/[0.08] border border-foreground/15 hover:border-[#C8AD77] text-xs font-bold uppercase tracking-wider text-foreground flex items-center justify-center gap-3 transition-all duration-300 cursor-pointer shadow-sm hover:scale-[1.01] active:scale-[0.99]"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </button>

                  {/* Elegant Luxury Divider */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-[1px] bg-foreground/10" />
                    <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-extrabold">
                      Or with email
                    </span>
                    <div className="flex-1 h-[1px] bg-foreground/10" />
                  </div>
                </div>
              )}

              {/* Email Authentication Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Full Name field on Sign Up */}
                {mode === 'signup' && (
                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
                      Full Name
                    </label>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Vikramaditya Rathore"
                        required
                        className="w-full bg-secondary border border-[#C8AD77]/25 focus:border-[#C8AD77] rounded-2xl py-3 pl-10 pr-4 text-xs text-foreground placeholder-muted-foreground focus:outline-none transition-all shadow-inner"
                      />
                    </div>
                  </div>
                )}

                {/* Email Address */}
                <div className="space-y-1.5 text-left">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      required
                      className="w-full bg-secondary border border-[#C8AD77]/25 focus:border-[#C8AD77] rounded-2xl py-3 pl-10 pr-4 text-xs text-foreground placeholder-muted-foreground focus:outline-none transition-all shadow-inner"
                    />
                  </div>
                </div>

                {/* Password field for signin & signup */}
                {mode !== 'forgot' && (
                  <div className="space-y-1.5 text-left">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
                        Password
                      </label>
                      {mode === 'signin' && (
                        <button
                          type="button"
                          onClick={() => {
                            setMode('forgot')
                            setErrorMsg(null)
                            setSuccessMsg(null)
                          }}
                          className="text-[10px] font-bold text-[#C8AD77] hover:underline cursor-pointer"
                        >
                          Forgot Password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                        className="w-full bg-secondary border border-[#C8AD77]/25 focus:border-[#C8AD77] rounded-2xl py-3 pl-10 pr-11 text-xs text-foreground placeholder-muted-foreground focus:outline-none transition-all shadow-inner"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                        title={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Submit Action Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full gold-button py-3.5 rounded-2xl text-xs font-black uppercase tracking-widest cursor-pointer shadow-lg shadow-[#C8AD77]/20 flex items-center justify-center gap-2 mt-2"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      <span>Authenticating...</span>
                    </span>
                  ) : (
                    <>
                      <span>
                        {mode === 'signin' && 'Sign In to Vault'}
                        {mode === 'signup' && 'Create VIP Account'}
                        {mode === 'forgot' && 'Send Recovery Link'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>

              {/* Forgot Mode Return Option */}
              {mode === 'forgot' && (
                <div className="mt-4 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signin')
                      setErrorMsg(null)
                      setSuccessMsg(null)
                    }}
                    className="text-xs text-[#C8AD77] font-bold hover:underline cursor-pointer"
                  >
                    ← Back to Sign In
                  </button>
                </div>
              )}

              {/* Security Footnote */}
              <div className="mt-6 pt-5 border-t border-foreground/10 flex items-center justify-center gap-2 text-[10px] text-muted-foreground">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C8AD77]" />
                <span>Protected by 256-Bit SSL · Official Supabase Authentication</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ════════════ LUXURY FOOTER STRIP ════════════ */}
      <footer className="relative z-20 w-full py-4 text-center text-[11px] text-muted-foreground border-t border-[#C8AD77]/20 bg-card/40 backdrop-blur-md">
        <span>© {new Date().getFullYear()} The Scent Maverick. All Rights Reserved. 100% Sealed Original Perfumes.</span>
      </footer>
    </div>
  )
}
