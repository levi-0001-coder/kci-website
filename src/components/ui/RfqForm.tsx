'use client'

import { useState, useRef } from 'react'
import { PRODUCT_OPTIONS } from '@/lib/data'
import ScrollReveal from '@/components/gsap/ScrollReveal'

type FormState = 'idle' | 'submitting' | 'success' | 'error'

interface Field {
  name:        string
  label:       string
  type:        'text' | 'email' | 'select' | 'textarea'
  required?:   boolean
  placeholder?: string
  maxLength?:   number
  options?:    readonly string[]
  span?:       'full' | 'half'
}

const FIELDS: Field[] = [
  { name: 'name',     label: 'Full Name',    type: 'text',  required: true,  placeholder: 'Dr. Arjun Mehta',        maxLength: 120, span: 'half' },
  { name: 'company',  label: 'Company',      type: 'text',  required: true,  placeholder: 'ABC Chemicals Pvt. Ltd', maxLength: 200, span: 'half' },
  { name: 'email',    label: 'Email',        type: 'email', required: true,  placeholder: 'you@company.com',        maxLength: 254, span: 'half' },
  { name: 'country',  label: 'Country',      type: 'text',  required: false, placeholder: 'India',                  maxLength: 100, span: 'half' },
  { name: 'product',  label: 'Product',      type: 'select',required: true,  options: PRODUCT_OPTIONS,               span: 'full' },
  { name: 'quantity', label: 'Quantity / Volume', type: 'text', required: false, placeholder: '500 kg / month',     maxLength: 120, span: 'full' },
  { name: 'message',  label: 'Message',      type: 'textarea', required: false, placeholder: 'Grade required, delivery timeline, additional specifications…', maxLength: 2000, span: 'full' },
]

const inputBase = `
  w-full bg-transparent border-0 border-b border-beige-mid px-0 py-2.5
  text-[0.88rem] font-calibri text-dark placeholder:text-silver-dark
  focus:outline-none focus:border-charcoal transition-colors duration-200
  appearance-none
`.replace(/\n/g, ' ').trim()

export default function RfqForm() {
  const [state, setState]   = useState<FormState>('idle')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const formRef             = useRef<HTMLFormElement>(null)

  const validate = (data: FormData): Record<string, string> => {
    const errs: Record<string, string> = {}
    if (!String(data.get('name') ?? '').trim())    errs.name    = 'Name is required'
    if (!String(data.get('company') ?? '').trim()) errs.company = 'Company is required'
    const email = String(data.get('email') ?? '').trim()
    if (!email)                                    errs.email   = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Enter a valid email'
    const product = String(data.get('product') ?? '')
    if (!product || product === 'Select a product') errs.product = 'Please select a product'
    return errs
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = formRef.current
    if (!form) return

    // Honeypot check — bots fill hidden fields
    const honeypot = form.querySelector<HTMLInputElement>('[name="_trap"]')
    if (honeypot?.value) return // silent drop

    const data = new FormData(form)
    const fieldErrors = validate(data)
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors)
      // Focus first errored field
      const first = form.querySelector<HTMLElement>(`[name="${Object.keys(fieldErrors)[0]}"]`)
      first?.focus()
      return
    }

    setErrors({})
    setState('submitting')

    try {
      const res = await fetch('/api/rfq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(data)),
      })
      if (res.ok) {
        setState('success')
        form.reset()
      } else {
        const json = await res.json().catch(() => ({}))
        setState('error')
        if (json.error) setErrors({ _form: json.error })
      }
    } catch {
      setState('error')
    }
  }

  if (state === 'success') {
    return (
      <ScrollReveal>
        <div
          className="border border-beige-mid bg-cream/60 p-8 sm:p-12 text-center"
          role="status"
          aria-live="polite"
        >
          <div className="w-10 h-10 rounded-full border border-gold flex items-center justify-center mx-auto mb-5">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M3 9l4.5 4.5L15 5" stroke="#809A6D" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <p className="font-display text-[1.4rem] font-light text-dark mb-2">Enquiry Received</p>
          <p className="text-[0.85rem] font-calibri text-text-muted leading-relaxed max-w-sm mx-auto">
            Our technical team will respond within one business day. Check your inbox for a confirmation.
          </p>
          <button
            onClick={() => setState('idle')}
            className="btn-ghost mt-6 text-[0.72rem]"
          >
            Submit another enquiry
          </button>
        </div>
      </ScrollReveal>
    )
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      aria-label="Request for Quotation"
      className="space-y-0"
    >
      {/* Honeypot — hidden from real users, bots fill it */}
      <input
        name="_trap"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute opacity-0 pointer-events-none h-0 w-0 overflow-hidden"
      />

      <p className="section-tag mb-6 sm:mb-8">Request a Quote</p>
      <h3 className="font-display text-[1.5rem] sm:text-[1.8rem] font-light text-dark mb-8 sm:mb-10">
        Technical Enquiry Form
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-7">
        {FIELDS.map((field) => (
          <div
            key={field.name}
            className={field.span === 'full' ? 'sm:col-span-2' : ''}
          >
            <label
              htmlFor={`rfq-${field.name}`}
              className="block text-[0.6rem] tracking-[0.18em] uppercase text-silver-dark mb-2 font-medium"
            >
              {field.label}
              {field.required && <span className="text-dark/70 ml-1" aria-label="required">*</span>}
            </label>

            {field.type === 'select' ? (
              <select
                id={`rfq-${field.name}`}
                name={field.name}
                className={`${inputBase} cursor-pointer`}
                aria-required={field.required}
                aria-invalid={!!errors[field.name]}
                aria-describedby={errors[field.name] ? `rfq-${field.name}-error` : undefined}
              >
                {field.options?.map((opt) => (
                  <option key={opt} value={opt === 'Select a product' ? '' : opt}>
                    {opt}
                  </option>
                ))}
              </select>
            ) : field.type === 'textarea' ? (
              <textarea
                id={`rfq-${field.name}`}
                name={field.name}
                rows={4}
                placeholder={field.placeholder}
                maxLength={field.maxLength}
                className={`${inputBase} resize-none`}
                aria-required={field.required}
                aria-invalid={!!errors[field.name]}
                aria-describedby={errors[field.name] ? `rfq-${field.name}-error` : undefined}
              />
            ) : (
              <input
                id={`rfq-${field.name}`}
                type={field.type}
                name={field.name}
                placeholder={field.placeholder}
                maxLength={field.maxLength}
                autoComplete={field.type === 'email' ? 'email' : field.name === 'name' ? 'name' : field.name === 'company' ? 'organization' : 'off'}
                className={inputBase}
                aria-required={field.required}
                aria-invalid={!!errors[field.name]}
                aria-describedby={errors[field.name] ? `rfq-${field.name}-error` : undefined}
              />
            )}

            {errors[field.name] && (
              <p
                id={`rfq-${field.name}-error`}
                role="alert"
                className="text-[0.68rem] text-red-600 mt-1.5 font-calibri"
              >
                {errors[field.name]}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Form-level error */}
      {(state === 'error' || errors._form) && (
        <p role="alert" className="text-[0.78rem] text-red-600 font-calibri mt-4 pt-4 border-t border-red-100">
          {errors._form ?? 'Something went wrong. Please email us directly at kcioffice@gmail.com'}
        </p>
      )}

      <div className="pt-8 sm:pt-10 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <button
          type="submit"
          disabled={state === 'submitting'}
          className="btn-primary disabled:opacity-60 disabled:cursor-not-allowed min-w-[180px]"
          aria-busy={state === 'submitting'}
        >
          {state === 'submitting' ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              Sending…
            </span>
          ) : 'Send Enquiry'}
        </button>
        <p className="text-[0.68rem] font-calibri text-silver-dark leading-relaxed">
          Strictly confidential. CoA &amp; MSDS on request.
        </p>
      </div>
    </form>
  )
}
