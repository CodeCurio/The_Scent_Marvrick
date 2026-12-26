import emailjs from '@emailjs/browser'

export type OrderEmailEvent =
  | 'order_paid'
  | 'order_cod'
  | 'order_dispatched'
  | 'order_delivered'
  | 'order_cancelled'
  | 'order_returned'

export interface OrderEmailPayload {
  event: OrderEmailEvent
  orderId: string
  customerName: string
  customerEmail: string
  items: { productName: string; quantity: number; price: number }[]
  totalAmount: number
  paymentMethod: string
  paymentId?: string
  shippingCity?: string
  courier?: string
  trackingId?: string
  customNote?: string
}

function getEmailJsConfig() {
  const serviceId = (process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || '').trim()
  const templateId = (process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || '').trim()
  const publicKey = (process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || '').trim()
  return {
    serviceId,
    templateId,
    publicKey,
    isConfigured: Boolean(serviceId && templateId && publicKey),
  }
}

function formatInrSimple(amount: number): string {
  return `₹${Math.round(Number(amount || 0)).toLocaleString('en-IN')}`
}

function buildEmailCopy(payload: OrderEmailPayload) {
  const totalStr = formatInrSimple(payload.totalAmount)
  const itemsText =
    payload.items && payload.items.length > 0
      ? payload.items.map((it) => `${it.productName} × ${it.quantity}`).join(', ')
      : 'Full-Size Fragrance Bottle'

  switch (payload.event) {
    case 'order_paid':
      return {
        email_subject: `Order Confirmed & Paid — ${payload.orderId} | The Scent Maverick`,
        status_badge: 'PAYMENT CONFIRMED',
        headline: 'Thank you! Your payment is verified and your order is confirmed.',
        message_body: `We have received your online payment of ${totalStr}${
          payload.paymentId ? ` (Payment Ref: ${payload.paymentId})` : ''
        }. Your factory-sealed fragrance bottles are being prepared for express air dispatch.`,
        items_summary: itemsText,
        total_amount: `${totalStr} (Paid Online)`,
      }

    case 'order_cod':
      return {
        email_subject: `COD Order Confirmed — ${payload.orderId} | The Scent Maverick`,
        status_badge: 'COD CONFIRMED',
        headline: 'Your Cash on Delivery order has been placed!',
        message_body: `Your order is confirmed for express air dispatch. Please keep ${totalStr} ready in cash or UPI upon delivery.`,
        items_summary: itemsText,
        total_amount: `${totalStr} (Cash on Delivery)`,
      }

    case 'order_dispatched':
      return {
        email_subject: `Order Dispatched — ${payload.orderId} | The Scent Maverick`,
        status_badge: 'DISPATCHED',
        headline: 'Great news! Your fragrance order is on the way.',
        message_body: `Your parcel has been handed over to ${payload.courier || 'our express courier partner'}${
          payload.trackingId ? ` (Tracking ID: ${payload.trackingId})` : ''
        }. You can track live updates from your account.`,
        items_summary: itemsText,
        total_amount: totalStr,
      }

    case 'order_delivered':
      return {
        email_subject: `Order Delivered — ${payload.orderId} | The Scent Maverick`,
        status_badge: 'DELIVERED',
        headline: 'Your order has been delivered!',
        message_body:
          'We hope you love your new fragrance. Remember to store your bottles away from direct sunlight for maximum longevity. Let us know how it wears!',
        items_summary: itemsText,
        total_amount: totalStr,
      }

    case 'order_cancelled': {
      const wasPrepaid = payload.paymentMethod.toLowerCase().includes('prepaid')
      return {
        email_subject: `Order Cancelled — ${payload.orderId} | The Scent Maverick`,
        status_badge: 'CANCELLED',
        headline: 'Your order has been cancelled.',
        message_body: wasPrepaid
          ? `Your order ${payload.orderId} has been cancelled. Since you paid online (${totalStr}), your refund will be processed back to your original payment method within 5–7 business days.`
          : `Your Cash on Delivery order ${payload.orderId} has been cancelled as requested. No payment was charged.`,
        items_summary: itemsText,
        total_amount: totalStr,
      }
    }

    case 'order_returned':
      return {
        email_subject: `Return / Refund Update — ${payload.orderId} | The Scent Maverick`,
        status_badge: 'RETURN UPDATE',
        headline: 'Update on your return request.',
        message_body:
          payload.customNote ||
          `We have processed a return/status update for order ${payload.orderId}. Our support team will reach out if any pickup details are required.`,
        items_summary: itemsText,
        total_amount: totalStr,
      }
  }
}

export async function sendOrderLifecycleEmail(payload: OrderEmailPayload): Promise<boolean> {
  if (typeof window === 'undefined') return false

  const recipient = (payload.customerEmail || '').trim()
  if (!recipient || !recipient.includes('@') || recipient === 'client@scentmaverick.in') {
    return false
  }

  const cfg = getEmailJsConfig()
  if (!cfg.isConfigured) {
    return false
  }

  try {
    const copy = buildEmailCopy(payload)
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      (typeof window !== 'undefined' ? window.location.origin : 'https://www.thescentmaverick.com')

    await emailjs.send(
      cfg.serviceId,
      cfg.templateId,
      {
        to_email: recipient,
        to_name: payload.customerName || 'Valued Client',
        customer_name: payload.customerName || 'Valued Client',
        order_id: payload.orderId,
        shipping_address: payload.shippingCity || 'India',
        cta_url: `${siteUrl.replace(/\/$/, '')}/account`,
        ...copy,
      },
      { publicKey: cfg.publicKey }
    )
    return true
  } catch (err) {
    // Non-blocking: never fail checkout or admin updates if email fails
    console.warn('EmailJS notification skipped/failed:', err)
    return false
  }
}
