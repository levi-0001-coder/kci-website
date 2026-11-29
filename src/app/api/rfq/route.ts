import { NextRequest, NextResponse } from 'next/server'
import * as Sentry              from '@sentry/nextjs'
import { insertEnquiry }        from '@/lib/db/enquiries'
import { logger }               from '@/lib/logger'
import { getAdminEmail, getFromEmail, getResendApiKey } from '@/lib/env'

interface RfqBody {
  name:      string
  company:   string
  email:     string
  country?:  string
  product:   string
  quantity?: string
  message?:  string
}

const RATE_LIMIT  = 3
const RATE_WINDOW = 60 * 60

async function isRateLimited(ip: string): Promise<boolean> {
  const url   = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) {
    logger.warn({ event: 'rfq.rate_limit_skipped', reason: 'Upstash not configured' })
    return false
  }
  try {
    const key     = `rfq:rl:${ip}`
    const incrRes = await fetch(`${url}/incr/${key}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const { result: count } = await incrRes.json() as { result: number }
    if (count === 1) {
      await fetch(`${url}/expire/${key}/${RATE_WINDOW}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
    }
    return count > RATE_LIMIT
  } catch (err) {
    logger.error({ event: 'rfq.rate_limit_error', action: 'fail_open', error: err })
    return false
  }
}

async function sendAdminNotification(body: RfqBody): Promise<void> {
  const apiKey = getResendApiKey()
  if (!apiKey) {
    logger.warn({ event: 'rfq.email_skipped', reason: 'RESEND_API_KEY not set' })
    return
  }
  const adminEmail = getAdminEmail()
  const fromEmail  = getFromEmail()
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify({
      from:    `KCI Enquiries <${fromEmail}>`,
      to:      [adminEmail],
      subject: `New RFQ — ${body.product} from ${body.company}`,
      html: `<h2>New Enquiry</h2>
        <table style="border-collapse:collapse;width:100%;font-family:sans-serif;font-size:14px">
          <tr><td style="padding:8px;font-weight:600;width:140px">Name</td><td style="padding:8px">${body.name}</td></tr>
          <tr style="background:#f9f9f9"><td style="padding:8px;font-weight:600">Company</td><td style="padding:8px">${body.company}</td></tr>
          <tr><td style="padding:8px;font-weight:600">Email</td><td style="padding:8px"><a href="mailto:${body.email}">${body.email}</a></td></tr>
          <tr style="background:#f9f9f9"><td style="padding:8px;font-weight:600">Country</td><td style="padding:8px">${body.country ?? '—'}</td></tr>
          <tr><td style="padding:8px;font-weight:600">Product</td><td style="padding:8px">${body.product}</td></tr>
          <tr style="background:#f9f9f9"><td style="padding:8px;font-weight:600">Quantity</td><td style="padding:8px">${body.quantity ?? '—'}</td></tr>
          <tr><td style="padding:8px;font-weight:600">Message</td><td style="padding:8px">${body.message ?? '—'}</td></tr>
        </table>`,
    }),
  })
  if (!res.ok) {
    const text = await res.text().catch(() => 'unknown')
    throw new Error(`Resend admin email failed: ${res.status} — ${text}`)
  }
  logger.info({ event: 'rfq.email_sent', to: 'admin', product: body.product })
}

async function sendConfirmation(body: RfqBody): Promise<void> {
  const apiKey = getResendApiKey()
  if (!apiKey) return
  const fromEmail = getFromEmail()
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify({
      from:    `King Chemical Industries <${fromEmail}>`,
      to:      [body.email],
      subject: `We've received your enquiry — King Chemical Industries`,
      html: `<p>Dear ${body.name},</p>
        <p>Thank you for your interest in <strong>${body.product}</strong>. Our team will respond within one business day.</p>
        <p><strong>Reference:</strong> ${body.company} — ${body.product}</p>
        <br/>
        <p style="color:#666;font-size:12px">King Chemical Industries | Plot No. 827/3, GIDC Estate, Jhagadia, Bharuch, Gujarat 393110<br/>
        This is an automated confirmation. Please do not reply to this email.</p>`,
    }),
  })
  if (!res.ok) throw new Error(`Resend confirmation failed: ${res.status}`)
  logger.info({ event: 'rfq.email_sent', to: 'enquirer', product: body.product })
}

export async function POST(req: NextRequest) {
  const forwarded = req.headers.get('x-forwarded-for')
  const parts     = forwarded ? forwarded.split(',') : []
  const ip        = parts[0]?.trim() ?? 'unknown'

  if (await isRateLimited(ip)) {
    logger.warn({ event: 'rfq.rate_limited', ip })
    return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 })
  }

  let body: RfqBody
  try {
    body = await req.json()
  } catch {
    logger.warn({ event: 'rfq.validation_fail', reason: 'invalid_json' })
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { name, company, email, product, country, quantity, message } = body

  if (!name?.trim() || !email?.trim() || !company?.trim() || !product?.trim()) {
    logger.warn({ event: 'rfq.validation_fail', reason: 'missing_required_fields' })
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    logger.warn({ event: 'rfq.validation_fail', reason: 'invalid_email_format' })
    return NextResponse.json({ error: 'Invalid email address' }, { status: 400 })
  }
  if (name.length > 120 || company.length > 200 || email.length > 254 || (message && message.length > 2000)) {
    logger.warn({ event: 'rfq.validation_fail', reason: 'input_too_long' })
    return NextResponse.json({ error: 'Input too long' }, { status: 400 })
  }

  // Structured audit log — PII-free (no name/email/message)
  logger.info({ event: 'rfq.received', product: product.trim(), country: country?.trim() ?? 'unknown', ip })

  const normalised = {
    name:     name.trim(),
    company:  company.trim(),
    email:    email.trim().toLowerCase(),
    country:  country?.trim()  || undefined,
    product:  product.trim(),
    quantity: quantity?.trim() || undefined,
    message:  message?.trim()  || undefined,
  }

  const dbPromise = insertEnquiry({
    name:    normalised.name,
    company: normalised.company,
    email:   normalised.email,
    product: normalised.product,
    ...(normalised.country  ? { country:  normalised.country }  : {}),
    ...(normalised.quantity ? { quantity: normalised.quantity } : {}),
    ...(normalised.message  ? { message:  normalised.message }  : {}),
    ...(ip !== 'unknown'    ? { ip_address: ip }                : {}),
  })

  const emailPromise = sendAdminNotification(normalised as RfqBody).catch((err: unknown) => {
    logger.error({ event: 'rfq.email_failed', to: 'admin', product: normalised.product, error: err })
  })

  const confirmPromise = sendConfirmation(normalised as RfqBody).catch((err: unknown) => {
    logger.error({ event: 'rfq.email_failed', to: 'enquirer', product: normalised.product, error: err })
  })

  const [{ id, error: dbError }] = await Promise.all([dbPromise, emailPromise, confirmPromise])

  if (dbError) {
    logger.error({ event: 'rfq.db_failed', product: normalised.product, country: normalised.country, error: new Error(String(dbError)) })
    Sentry.withScope((scope) => {
      scope.setFingerprint(['rfq-db-failed'])
      scope.setTag('event', 'rfq.db_failed')
      scope.setContext('enquiry', { product: normalised.product, country: normalised.country })
      Sentry.captureException(new Error(`RFQ DB insert failed: ${dbError}`))
    })
    return NextResponse.json(
      { error: 'Failed to save enquiry. Please email us directly at kcioffice@gmail.com' },
      { status: 500 },
    )
  }

  logger.info({ event: 'rfq.saved', id, product: normalised.product, country: normalised.country })
  return NextResponse.json({ success: true, id }, { status: 201 })
}
