import { NextRequest, NextResponse } from 'next/server'
import { insertEnquiry }             from '@/lib/db/enquiries'

// ── Interfaces ────────────────────────────────────────────────────────────
interface RfqBody {
  name:      string
  company:   string
  email:     string
  country?:  string
  product:   string
  quantity?: string
  message?:  string
}

// ── Rate limiting (simple in-memory — use Upstash Redis for production) ───
const rateMap = new Map<string, { count: number; ts: number }>()
const RATE_LIMIT  = 3
const RATE_WINDOW = 60 * 60 * 1000 // 1 hour

function isRateLimited(ip: string): boolean {
  const now   = Date.now()
  const entry = rateMap.get(ip)
  if (!entry || now - entry.ts > RATE_WINDOW) {
    rateMap.set(ip, { count: 1, ts: now })
    return false
  }
  if (entry.count >= RATE_LIMIT) return true
  entry.count++
  return false
}

// ── POST /api/rfq ──────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  // Rate limit
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown'
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  // Parse body
  let body: RfqBody
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  // Validate required fields
  const { name, company, email, product, country, quantity, message } = body
  if (!name?.trim() || !email?.trim() || !company?.trim() || !product?.trim()) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Invalid email address' }, { status: 400 })
  }

  // ── 1. Save enquiry to Supabase ──────────────────────────────────────────
  // Runs in parallel with the email send below.
  // If Supabase is not configured, insertEnquiry() returns {} safely.
  const dbPromise = insertEnquiry({
    name, company, email,
    country:    country  || undefined,
    product,
    quantity:   quantity || undefined,
    message:    message  || undefined,
    ip_address: ip !== 'unknown' ? ip : undefined,
  })

  // ── 2. Send via Resend ───────────────────────────────────────────────────
  const RESEND_API_KEY = process.env.RESEND_API_KEY
  const TO_EMAIL       = process.env.ENQUIRY_TO_EMAIL   ?? 'info@kingchemicalindustries.com'
  const FROM_EMAIL     = process.env.ENQUIRY_FROM_EMAIL ?? 'enquiries@kingchemicalindustries.com'

  if (!RESEND_API_KEY) {
    // Dev mode — log to console, still save to Supabase
    console.log('[KCI RFQ] New enquiry (no RESEND_API_KEY set):', {
      name, company, email, country, product, quantity, message,
      receivedAt: new Date().toISOString(),
    })
    const { id: enquiryId } = await dbPromise
    return NextResponse.json({ success: true, mode: 'dev', enquiryId })
  }

  const emailHtml = `
    <div style="font-family: 'Jost', Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2A5F78;">
      <div style="background: #2A5F78; padding: 24px 32px;">
        <h1 style="font-family: Georgia, serif; color: #629BB5; font-size: 20px; font-weight: 300; margin: 0; letter-spacing: 0.08em; text-transform: uppercase;">
          King Chemical Industries
        </h1>
        <p style="color: #447F9B; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; margin: 4px 0 0;">
          New Product Enquiry
        </p>
      </div>

      <div style="background: #D8EBF3; padding: 32px; border: 1px solid #DAEEE1; border-top: none;">
        <table style="width: 100%; border-collapse: collapse;">
          ${[
            ['Name',          name],
            ['Company',       company],
            ['Email',         email],
            ['Country',       country || '—'],
            ['Product',       product],
            ['Quantity',      quantity || '—'],
          ].map(([label, value]) => `
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #B9DBE1; font-size: 11px;
                         text-transform: uppercase; letter-spacing: 0.14em; color: #447F9B;
                         width: 130px; vertical-align: top;">
                ${label}
              </td>
              <td style="padding: 8px 0; border-bottom: 1px solid #B9DBE1; font-size: 13px;
                         color: #3A7A96; vertical-align: top;">
                ${value}
              </td>
            </tr>
          `).join('')}
        </table>

        ${message ? `
          <div style="margin-top: 20px;">
            <p style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.14em; color: #447F9B; margin: 0 0 8px;">
              Message / Requirements
            </p>
            <p style="font-size: 13px; color: #3A7A96; line-height: 1.7; background: #B9DBE1;
                      padding: 12px 16px; border-left: 2px solid #629BB5; margin: 0;">
              ${message.replace(/\n/g, '<br>')}
            </p>
          </div>
        ` : ''}

        <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #DAEEE1;">
          <p style="font-size: 11px; color: #447F9B; margin: 0;">
            Received: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST
          </p>
          <a href="mailto:${email}" style="display: inline-block; margin-top: 12px; padding: 10px 20px;
             background: #2A5F78; color: #EAF4F8; font-size: 11px; letter-spacing: 0.14em;
             text-transform: uppercase; text-decoration: none;">
            Reply to ${name}
          </a>
        </div>
      </div>
    </div>
  `

  // Send notification to KCI + save to DB in parallel
  const [notifyRes, { id: enquiryId }] = await Promise.all([
    fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type':  'application/json',
      },
      body: JSON.stringify({
        from:    `KCI Website <${FROM_EMAIL}>`,
        to:      [TO_EMAIL],
        replyTo: email,
        subject: `New Enquiry: ${product} — ${company}`,
        html:    emailHtml,
      }),
    }),
    dbPromise,
  ])

  if (!notifyRes.ok) {
    console.error('[KCI RFQ] Resend error:', await notifyRes.text())
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 })
  }

  // Send confirmation to enquirer (non-blocking)
  fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${RESEND_API_KEY}`,
      'Content-Type':  'application/json',
    },
    body: JSON.stringify({
      from:    `King Chemical Industries <${FROM_EMAIL}>`,
      to:      [email],
      subject: 'We received your enquiry — King Chemical Industries',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; color: #2A5F78;">
          <div style="background: #2A5F78; padding: 24px 32px; margin-bottom: 0;">
            <h1 style="font-family: Georgia, serif; color: #629BB5; font-size: 18px; font-weight: 300; margin: 0; letter-spacing: 0.08em; text-transform: uppercase;">
              King Chemical Industries
            </h1>
          </div>
          <div style="background: #D8EBF3; padding: 32px; border: 1px solid #DAEEE1; border-top: none;">
            <p style="font-size: 14px; color: #3A7A96; line-height: 1.7;">Dear ${name},</p>
            <p style="font-size: 14px; color: #3A7A96; line-height: 1.7;">
              Thank you for your enquiry regarding <strong>${product}</strong>. We have received
              your message and our technical team will respond within one business day.
            </p>
            <p style="font-size: 13px; color: #4A7A8A; line-height: 1.7;">
              For urgent requirements, you can reach us directly:<br/>
              📞 +91 90990 56327 (also on WhatsApp)<br/>
              ✉️ info@kingchemicalindustries.com
            </p>
            <p style="font-size: 13px; color: #4A7A8A; margin-top: 20px;">
              Kind regards,<br/>
              <strong style="color: #3A7A96;">King Chemical Industries</strong><br/>
              Plot No. 827/3, GIDC Estate, Jhagadia, Dist. Bharuch, Gujarat 393110
            </p>
          </div>
        </div>
      `,
    }),
  }).catch(() => {/* confirmation email failure is non-critical */})

  return NextResponse.json({ success: true, enquiryId })
}
