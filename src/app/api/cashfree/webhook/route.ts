import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { getCashfreeConfig, verifyCashfreeWebhookSignature } from '@/lib/cashfree'

export async function POST(req: NextRequest) {
  try {
    const cfg = getCashfreeConfig()
    const rawBody = await req.text()
    const signature = req.headers.get('x-webhook-signature') || ''
    const timestamp = req.headers.get('x-webhook-timestamp') || ''

    if (!verifyCashfreeWebhookSignature(timestamp, rawBody, signature, cfg.secretKey)) {
      return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 })
    }

    const payload = JSON.parse(rawBody)
    const eventType = String(payload?.type || '')
    const orderId = payload?.data?.order?.order_id ? String(payload.data.order.order_id) : ''
    const cfPaymentId = payload?.data?.payment?.cf_payment_id
      ? String(payload.data.payment.cf_payment_id)
      : undefined
    const paymentStatus = String(payload?.data?.payment?.payment_status || '')

    if (orderId && (eventType === 'PAYMENT_SUCCESS_WEBHOOK' || paymentStatus === 'SUCCESS')) {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
      const supabaseKey =
        process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

      if (supabaseUrl && supabaseKey) {
        const supabase = createClient(supabaseUrl, supabaseKey)
        const { data: existing } = await supabase
          .from('orders')
          .select('payment, timeline')
          .eq('id', orderId)
          .maybeSingle()

        if (existing) {
          const prevPayment = (existing.payment as Record<string, unknown>) || {}
          const prevTimeline = Array.isArray(existing.timeline) ? existing.timeline : []
          await supabase
            .from('orders')
            .update({
              payment: {
                ...prevPayment,
                status: 'paid',
                razorpayPaymentId: cfPaymentId || prevPayment.razorpayPaymentId,
                paidAt: new Date().toISOString(),
              },
              timeline: [
                ...prevTimeline,
                {
                  timestamp: new Date().toISOString(),
                  actor: 'Cashfree Webhook',
                  event: 'Payment Confirmed',
                  note: cfPaymentId ? `Cashfree Payment ID: ${cfPaymentId}` : 'Verified via webhook',
                },
              ],
            })
            .eq('id', orderId)
        }
      }
    }

    return NextResponse.json({ received: true })
  } catch (err) {
    console.error('Cashfree webhook error:', err)
    return NextResponse.json({ error: 'Webhook processing error' }, { status: 500 })
  }
}
