# KCI Website — Observability Runbook

Everything you need to go from zero visibility to full production monitoring.
Estimated setup time: **45 minutes**.

---

## 1. Sentry — Error Tracking (15 min)

Catches: unhandled JS exceptions, API route failures, React render errors, failed DB writes, failed email delivery.

### Setup steps

1. Go to [sentry.io](https://sentry.io) → Create account (free) → Create project → Next.js
2. Copy your DSN from **Settings → Projects → [your project] → Client Keys**
3. Add to Vercel environment variables (Settings → Environment Variables):

```
SENTRY_DSN               = https://xxxx@oXXX.ingest.sentry.io/XXXX
NEXT_PUBLIC_SENTRY_DSN   = https://xxxx@oXXX.ingest.sentry.io/XXXX
```

Both use the same DSN value. The `NEXT_PUBLIC_` prefix exposes it to the browser (safe — Sentry DSNs are designed to be public).

4. **Optionally** add source maps (makes stack traces show your actual code, not minified output):

```bash
# In Vercel settings, also add:
SENTRY_AUTH_TOKEN = sntrys_xxxx   # From Sentry → Settings → Auth Tokens
SENTRY_ORG        = your-org-slug
SENTRY_PROJECT    = kci-website
```

5. Redeploy. Submit a test RFQ with an invalid product to confirm events appear in Sentry.

### What gets sent to Sentry

| Event | Severity | When |
|---|---|---|
| `rfq.db_failed` | Critical | Supabase insert fails — lead lost |
| `rfq.email_failed` | Warning | Resend call fails — admin not notified |
| `rfq.rate_limit_error` | Warning | Redis unreachable |
| `order.create_failed` | Error | Order DB insert fails |
| `order.update_failed` | Error | Order status update fails |
| React render crash | Error | Any component throws during render |
| Unhandled JS exception | Error | Any uncaught browser error |

### PII policy

Sentry is configured to:
- **Never log** name, email, or message fields (stripped in `beforeSend`)
- **Only log** product name, country, event type, and error details
- Strip query parameters from request URLs
- This is compliant with DPDP Act 2023 and GDPR Article 25 (data minimisation)

---

## 2. Uptime Monitoring (5 min)

### Option A: BetterUptime (recommended — WhatsApp alerts)

1. Go to [betteruptime.com](https://betteruptime.com) → Free account
2. **New Monitor** → HTTP monitor
3. Settings:
   ```
   URL:              https://www.kingchemicalindustries.com
   Check frequency:  Every 3 minutes
   Regions:          Mumbai (or nearest)
   Alert after:      2 failed checks (6 minutes down before alert)
   ```
4. **Notifications** → Add WhatsApp → Enter KCI's number
5. Add a second monitor for the RFQ endpoint health:
   ```
   URL:    https://www.kingchemicalindustries.com/api/rfq
   Method: POST
   Body:   {}
   Expected status: 400  (empty body → validation fail, not 500)
   ```
   This confirms the API route is alive even if it returns validation errors.

### Option B: UptimeRobot (free, email only)

1. [uptimerobot.com](https://uptimerobot.com) → Free account
2. Add monitor: HTTP(s), URL `https://www.kingchemicalindustries.com`, every 5 min
3. Alert contacts → Add KCI email

### What triggers an alert

- HTTP response is not 2xx/3xx
- Response takes > 30 seconds
- DNS resolution fails
- SSL certificate expires (BetterUptime alerts 30 days before expiry)

---

## 3. Vercel Speed Insights — Web Vitals (already integrated)

Speed Insights is already added to `layout.tsx`. Once deployed to Vercel:

1. Go to your Vercel project → **Analytics** tab
2. Enable Speed Insights (free on Hobby/Pro plan)
3. Metrics automatically collected:
   - **LCP** (Largest Contentful Paint) — target < 2.5s
   - **FID** (First Input Delay) — target < 100ms
   - **CLS** (Cumulative Layout Shift) — target < 0.1
   - **TTFB** (Time to First Byte)

### Current known perf risks

- Three.js canvas init may block LCP on slow mobile connections (canvas renders before hero text settles)
- GSAP page transition curtain adds ~400ms to FCP — intentional design choice
- If LCP > 2.5s, next action: lazy-load Three.js canvas, preload the background image (already done)

---

## 4. Structured Log Reference

All API routes use the structured logger at `src/lib/logger.ts`.
Logs are JSON in production and colour-coded in development.

### Log format

```json
{
  "level": "info",
  "timestamp": "2025-08-07T09:32:14.221Z",
  "service": "kci-website",
  "env": "production",
  "event": "rfq.saved",
  "id": "uuid-here",
  "product": "Fenbendazole",
  "country": "India"
}
```

### Reading logs on Vercel

1. Vercel Dashboard → Project → **Logs** tab
2. Filter by function: `api/rfq` or `api/orders`
3. Search for event names:
   - `rfq.db_failed` — CRITICAL: investigate immediately
   - `rfq.saved` — normal successful submission
   - `rfq.rate_limited` — may indicate scraping/abuse
   - `order.auth_failed` — may indicate probing

### Setting up log alerts on Vercel

1. Vercel → Project → **Log Drains** → Connect to Datadog / Axiom / Better Stack
2. Create alert rule: `event = "rfq.db_failed"` → PagerDuty/Slack/WhatsApp

---

## 5. Environment Validation

`src/lib/env.ts` validates required vars at startup.

- **Production**: throws hard if any required var is missing → Vercel build fails, deploy blocked
- **Development**: warns to console, continues with static fallbacks

Required vars in production:
```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
RESEND_API_KEY
ORDERS_API_KEY
```

If a deploy succeeds but the RFQ form silently fails → check Vercel env vars against `.env.example`.

---

## 6. Incident Response

### RFQ form broken in production

1. Check Sentry → Issues → filter by `rfq.db_failed`
2. Check Vercel logs → filter `api/rfq` → look for `"level":"error"`
3. If Supabase: check [status.supabase.com](https://status.supabase.com)
4. If Resend: check [status.resend.com](https://status.resend.com)
5. Workaround: update the ContactSection to show KCI's WhatsApp number prominently while investigating

### Site down (uptime alert fires)

1. Check [vercel.com/status](https://vercel.com/status)
2. Check [dnschecker.org](https://dnschecker.org) for DNS propagation issues
3. Check SSL: `curl -I https://www.kingchemicalindustries.com`
4. Check last deploy: Vercel Dashboard → Deployments → rollback if needed

### Sentry alert volume too high

If Sentry free tier quota (5,000 errors/month) fills up:
1. Add `ignoreErrors` patterns in `sentry.client.config.ts`
2. Lower `tracesSampleRate` from 0.1 to 0.05
3. Or upgrade Sentry plan (~$26/month for Team)
