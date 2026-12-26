import { NextRequest, NextResponse } from 'next/server'
import { getCashfreeConfig, getCashfreeHeaders } from '@/lib/cashfree'

export async function POST(req: NextRequest) {
  try {
    const cfg = getCashfreeConfig()
    if (!cfg.isConfigured) {
      return NextResponse.json(
        { error: 'Cashfree API credentials are not configured on the server.' },
        { status: 500 }
      )
    }

    const body = await req.json()
    const orderId = String(body?.orderId || '').trim()
    const amount = Number(body?.amount || 0)
    const customerId = String(body?.customerId || 'guest')
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 45) || `cust_${Date.now()}`
    const customerName = String(body?.customerName || 'Valued Client').trim().slice(0, 100)
    const customerEmail = String(body?.customerEmail || 'client@thescentmaverick.com').trim()
    const rawPhone = String(body?.customerPhone || '').replace(/\D/g, '')
    const customerPhone = rawPhone.length >= 10 ? rawPhone.slice(-10) : '9999999999'

    if (!orderId || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: 'Invalid orderId or payable amount.' },
        { status: 400 }
      )
    }

    const rawOrigin =
      req.headers.get('origin') ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      'https://www.thescentmaverick.com'

    // Cashfree Production requires HTTPS return_url & notify_url (localhost http:// is rejected)
    const isHttpsOrigin = rawOrigin.startsWith('https://')
    const safeOrigin =
      cfg.mode === 'production' && !isHttpsOrigin
        ? 'https://www.thescentmaverick.com'
        : rawOrigin.replace(/\/$/, '')

    const payload = {
      order_id: orderId,
      order_amount: Number(amount.toFixed(2)),
      order_currency: 'INR',
      customer_details: {
        customer_id: customerId,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
      },
      order_meta: {
        return_url: `${safeOrigin}/?cf_order_id={order_id}`,
        notify_url: `${safeOrigin}/api/cashfree/webhook`,
      },
      order_note: `The Scent Maverick Order ${orderId}`,
    }

    const cfRes = await fetch(`${cfg.baseUrl}/orders`, {
      method: 'POST',
      headers: getCashfreeHeaders(cfg.appId, cfg.secretKey),
      body: JSON.stringify(payload),
    })

    const rawText = await cfRes.text()
    let cfData: Record<string, unknown> = {}
    try {
      cfData = rawText ? JSON.parse(rawText) : {}
    } catch {
      return NextResponse.json(
        { error: `Cashfree returned invalid response (${cfRes.status}): ${rawText.slice(0, 160)}` },
        { status: 502 }
      )
    }

    if (!cfRes.ok || !cfData?.payment_session_id) {
      return NextResponse.json(
        {
          error: String(cfData?.message || `Failed to initialize Cashfree payment session (${cfRes.status}).`),
          code: cfData?.code,
        },
        { status: cfRes.status || 502 }
      )
    }

    return NextResponse.json({
      order_id: cfData.order_id,
      cf_order_id: cfData.cf_order_id,
      payment_session_id: cfData.payment_session_id,
      mode: cfg.mode,
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unexpected error creating Cashfree order.'
    console.error('Cashfree create-order error:', err)
    return NextResponse.json(
      { error: `Cashfree order error: ${msg}` },
      { status: 500 }
    )
  }
}
