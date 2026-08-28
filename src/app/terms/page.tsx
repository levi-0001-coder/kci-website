import type { Metadata } from 'next'
import Link from 'next/link'
import { COMPANY } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Terms and Conditions for King Chemical Industries — governing use of our website and services.',
}

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-warm-white">
      <div className="bg-dark px-8 lg:px-16 py-16">
        <Link href="/" className="font-display text-[1rem] text-cream tracking-[0.1em] uppercase mb-6 block">
          ← King Chemical Industries
        </Link>
        <h1 className="font-display text-[2.8rem] font-light text-cream leading-tight">
          Terms &amp; Conditions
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
          These Terms &amp; Conditions govern your use of the website operated by
          King Chemical Industries (&quot;KCI&quot;, &quot;we&quot;, &quot;us&quot;), a partnership firm registered at
          Plot No. 827/3, GIDC Estate, Jhagadia, Dist. Bharuch, Gujarat 393110, India
          (GST: {COMPANY.gst}, IEC: {COMPANY.iec}).
          By accessing this website you agree to these terms.
        </p>

        <h2>1. Website Use</h2>
        <p>
          This website is intended for business-to-business (B2B) enquiries from
          qualified buyers, distributors, and research organisations. The content
          provided is for informational purposes only and does not constitute a binding
          offer or contract.
        </p>
        <p>
          You agree not to misuse this website, submit false enquiries, attempt
          unauthorised access, or use automated tools to scrape its content.
        </p>

        <h2>2. Product Information</h2>
        <p>
          Product descriptions, specifications, purity values, and capacity figures
          on this website are indicative only. Final product specifications are
          confirmed in writing via our Certificate of Analysis (CoA) issued with
          each batch. KCI reserves the right to modify product availability and
          specifications without prior notice.
        </p>
        <p>
          All products are manufactured and supplied in compliance with applicable
          Indian regulations, including conditions stipulated under GPCB CCA No.
          AWH-146728 and Environment Clearance SEIAA/GJ/IND3/458414.
        </p>

        <h2>3. Enquiries & Quotations</h2>
        <p>
          Submitting an enquiry form on this website does not constitute a purchase
          order or binding agreement. Quotations issued by KCI are valid for 30 days
          unless otherwise stated. All sales are subject to KCI&apos;s standard Sales
          &amp; Purchase terms provided at the time of order confirmation.
        </p>

        <h2>4. Regulatory Compliance</h2>
        <p>
          It is the buyer&apos;s sole responsibility to ensure that the products they
          purchase comply with all applicable laws, regulations, and import/export
          requirements in their country of destination. KCI provides documentation
          (CoA, MSDS, IEC certificate) to assist with regulatory compliance but
          cannot be held responsible for the buyer&apos;s regulatory obligations.
        </p>
        <p>
          Certain chemicals may be subject to import restrictions or controlled
          substance regulations in specific countries. Buyers must obtain all
          necessary permits and licences before placing an order.
        </p>

        <h2>5. Intellectual Property</h2>
        <p>
          All content on this website — including text, product data, company
          information, and design — is the property of King Chemical Industries.
          Reproduction or redistribution without prior written consent is prohibited.
        </p>

        <h2>6. Limitation of Liability</h2>
        <p>
          KCI makes no warranties, express or implied, regarding the completeness
          or accuracy of information on this website. To the fullest extent permitted
          by law, KCI shall not be liable for any indirect, incidental, or
          consequential damages arising from use of this website or reliance on
          its content.
        </p>

        <h2>7. Governing Law</h2>
        <p>
          These terms are governed by the laws of India. Any disputes shall be
          subject to the exclusive jurisdiction of the courts in Bharuch, Gujarat, India.
        </p>

        <h2>8. Changes to These Terms</h2>
        <p>
          We may update these Terms &amp; Conditions from time to time. The date at the
          top of this page reflects the most recent revision. Continued use of the
          website after changes constitutes acceptance of the revised terms.
        </p>

        <h2>9. Contact</h2>
        <p>
          For questions regarding these terms:<br />
          <strong>King Chemical Industries</strong><br />
          Plot No. 827/3, GIDC Estate, Jhagadia, Dist. Bharuch, Gujarat 393110<br />
          Email: <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a><br />
          Phone: {COMPANY.phone}
        </p>
      </div>
    </div>
  )
}
