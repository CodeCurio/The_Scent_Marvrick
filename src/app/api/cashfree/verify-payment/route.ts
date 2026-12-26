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
    if (!orderId) {
      return NextResponse.json({ error: 'Missing orderId.' }, { status: 400 })
    }

    const headers = getCashfreeHeaders(cfg.appId, cfg.secretKey)

    const [orderRes, paymentsRes] = await Promise.all([
      fetch(`${cfg.baseUrl}/orders/${encodeURIComponent(orderId)}`, {
        method: 'GET',
        headers,
      }),
      fetch(`${cfg.baseUrl}/orders/${encodeURIComponent(orderId)}/payments`, {
        method: 'GET',
        headers,
      }),
    ])

    const orderData = await orderRes.json()
    if (!orderRes.ok) {
      return NextResponse.json(
        { verified: false, error: orderData?.message || 'Unable to verify Cashfree order.' },
        { status: orderRes.status || 502 }
      )
    }

    const paymentsData = paymentsRes.ok ? await paymentsRes.json() : []
    const paymentsList = Array.isArray(paymentsData) ? paymentsData : []
    const successPayment = paymentsList.find((p) => p?.payment_status === 'SUCCESS')
    const verified = orderData?.order_status === 'PAID' || Boolean(successPayment)

    return NextResponse.json({
      verified,
      order_status: orderData?.order_status || 'UNKNOWN',
      cf_order_id: orderData?.cf_order_id,
      cf_payment_id: successPayment?.cf_payment_id ? String(successPayment.cf_payment_id) : undefined,
      payment_group: successPayment?.payment_group || undefined,
      payment_time: successPayment?.payment_time || undefined,
    })
  } catch (err) {
    console.error('Cashfree verify-payment error:', err)
    return NextResponse.json(
      { verified: false, error: 'Unexpected error verifying Cashfree payment.' },
      { status: 500 }
    )
  }
}
