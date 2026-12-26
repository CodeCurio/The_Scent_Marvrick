import crypto from 'crypto'

export type CashfreeMode = 'sandbox' | 'production'

export const CASHFREE_API_VERSION = '2023-08-01'

function cleanEnvValue(val?: string): string {
  if (!val) return ''
  // Strip inline comments if present (e.g. `production # comment`) and trim
  return val.split('#')[0].trim()
}

export function getCashfreeConfig() {
  const rawEnv = cleanEnvValue(process.env.CASHFREE_ENV).toLowerCase()
  const mode: CashfreeMode = rawEnv === 'production' ? 'production' : 'sandbox'
  const appId = cleanEnvValue(process.env.CASHFREE_APP_ID)
  const secretKey = cleanEnvValue(process.env.CASHFREE_SECRET_KEY)
  const baseUrl =
    mode === 'production'
      ? 'https://api.cashfree.com/pg'
      : 'https://sandbox.cashfree.com/pg'

  return {
    mode,
    appId,
    secretKey,
    baseUrl,
    isConfigured: Boolean(appId && secretKey),
  }
}

export function getCashfreeHeaders(appId: string, secretKey: string) {
  return {
    'Content-Type': 'application/json',
    'x-api-version': CASHFREE_API_VERSION,
    'x-client-id': appId,
    'x-client-secret': secretKey,
  }
}

export function verifyCashfreeWebhookSignature(
  timestamp: string,
  rawBody: string,
  signature: string,
  secretKey: string
): boolean {
  if (!timestamp || !rawBody || !signature || !secretKey) return false
  try {
    const signedPayload = `${timestamp}${rawBody}`
    const expected = crypto
      .createHmac('sha256', secretKey)
      .update(signedPayload)
      .digest('base64')

    const a = Buffer.from(expected, 'utf8')
    const b = Buffer.from(signature, 'utf8')
    if (a.length !== b.length) return false
    return crypto.timingSafeEqual(a, b)
  } catch {
    return false
  }
}
