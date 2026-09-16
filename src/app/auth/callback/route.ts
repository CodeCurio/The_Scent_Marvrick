import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  // if "next" is in param, use it as the redirect destination
  const next = searchParams.get('next') ?? '/'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const isLocalEnv = process.env.NODE_ENV === 'development'
      const forwardedHost = request.headers.get('x-forwarded-host') // original origin before load balancer
      const isCorrectHost = isLocalEnv ? `${origin}${next}` : forwardedHost ? `https://${forwardedHost}${next}` : `${origin}${next}`
      return NextResponse.redirect(isCorrectHost)
    }
  }

  // return the user to an error page with instructions or home
  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`)
}
