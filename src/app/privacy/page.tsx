import type { Metadata } from 'next'
import Link from 'next/link'
import { COMPANY } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy Policy for King Chemical Industries website — how we collect and use your information.',
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-warm-white">
      {/* Header */}
      <div className="bg-dark px-8 lg:px-16 py-16">
        <Link href="/" className="font-display text-[1rem] text-cream tracking-[0.1em] uppercase mb-6 block">
          ← King Chemical Industries
        </Link>
        <h1 className="font-display text-[2.8rem] font-light text-cream leading-tight">
          Privacy Policy
        </h1>
        <p className="text-silver-dark text-[0.8rem] mt-2">Last updated: January 2025</p>
      </div>

      <div className="max-w-3xl px-8 lg:px-16 py-16 prose-kci">
        <style>{`
          .prose-kci h2 { font-family: var(--font-cormorant); font-size: 1.6rem; font-weight: 300; color: #2A5F78; margin: 2.5rem 0 1rem; }
          .prose-kci p, .prose-kci li { font-size: 0.88rem; line-height: 1.85; color: #4A7A8A; margin-bottom: 0.75rem; }
          .prose-kci ul { padding-left: 1.25rem; margin-bottom: 1rem; }
          .prose-kci strong { color: #3A7A96; font-weight: 500; }
          .prose-kci a { color: #629BB5; text-decoration: underline; }
        `}</style>

        <p>
          King Chemical Industries (&quot;KCI&quot;, &quot;we&quot;, &quot;our&quot;, &quot;us&quot;), a partnership firm registered at
          Plot No. 827/3, GIDC Estate, Jhagadia, Dist. Bharuch, Gujarat 393110, India
          (GST: {COMPANY.gst}), operates the website at{' '}
          <a href={COMPANY.website}>{COMPANY.website}</a>.
        </p>
        <p>
          This Privacy Policy explains how we collect, use, and protect the personal
          information you provide when using our website or submitting an enquiry.
        </p>

        <h2>Information We Collect</h2>
        <p>When you submit an enquiry through our website, we collect:</p>
        <ul>
          <li>Full name and company name</li>
          <li>Business email address</li>
          <li>Country of delivery</li>
          <li>Product interest and quantity requirements</li>
          <li>Any additional details you voluntarily provide in the message field</li>
        </ul>
        <p>
          We also collect standard server logs including your IP address, browser type,
          and pages visited for security and analytics purposes.
        </p>

        <h2>How We Use Your Information</h2>
        <p>We use the information you provide to:</p>
        <ul>
          <li>Respond to your product enquiries and provide quotations</li>
          <li>Send you technical documentation such as CoA and MSDS upon request</li>
          <li>Process and fulfil orders where applicable</li>
          <li>Comply with applicable Indian and international legal obligations</li>
        </ul>
        <p>
          We do <strong>not</strong> sell, rent, or share your personal data with third parties
          for marketing purposes.
        </p>

        <h2>Data Retention</h2>
        <p>
          We retain your enquiry data for up to 3 years for business record-keeping
          purposes, or as required by applicable law. You may request deletion of your
          data at any time by contacting us.
        </p>

        <h2>Data Security</h2>
        <p>
          All form submissions are transmitted over HTTPS. We use Resend (an email
          delivery service) to process enquiry emails. Your data is not stored in a
          publicly accessible database.
        </p>

        <h2>Your Rights</h2>
        <p>You have the right to:</p>
        <ul>
          <li>Access the personal information we hold about you</li>
          <li>Request correction of inaccurate information</li>
          <li>Request deletion of your personal data</li>
          <li>Withdraw consent for communications at any time</li>
        </ul>

        <h2>Cookies</h2>
        <p>
          Our website does not currently use tracking cookies or third-party analytics.
          Standard browser session cookies may be used for technical functionality only.
        </p>

        <h2>Contact</h2>
        <p>
          For any privacy-related requests or questions, please contact us:<br />
          <strong>King Chemical Industries</strong><br />
          Plot No. 827/3, GIDC Estate, Jhagadia, Dist. Bharuch, Gujarat 393110<br />
          Email: <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a><br />
          Phone: {COMPANY.phone}
        </p>
      </div>
    </div>
  )
}
