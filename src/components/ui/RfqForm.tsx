'use client'

import { useState } from 'react'
import type { RfqFormData } from '@/types'
import { PRODUCT_OPTIONS, COMPANY } from '@/lib/data'
import { cn } from '@/lib/utils'

const INITIAL: RfqFormData = {
  name: '', company: '', email: '', country: '',
  product: '', quantity: '', message: '',
}

export default function RfqForm() {
  const [form,   setForm]   = useState<RfqFormData>(INITIAL)
  const [errors, setErrors] = useState<Partial<RfqFormData>>({})
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  const validate = () => {
    const e: Partial<RfqFormData> = {}
    if (!form.name.trim())    e.name    = 'Required'
    if (!form.email.trim())   e.email   = 'Required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email'
    if (!form.company.trim()) e.company = 'Required'
    if (!form.product)        e.product = 'Please select a product'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setForm(p => ({ ...p, [name]: value }))
    if (errors[name as keyof RfqFormData]) setErrors(p => ({ ...p, [name]: undefined }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setStatus('loading')
    try {
      const res = await fetch('/api/rfq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error()
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div className="bg-warm-white border border-silver/20 p-8 sm:p-10 flex flex-col
                      items-center justify-center text-center min-h-[320px] sm:min-h-[400px]">
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border border-gold flex items-center
                        justify-center text-gold font-display text-lg sm:text-xl mb-4 sm:mb-5">✓</div>
        <h4 className="font-display text-xl sm:text-2xl font-light text-dark mb-3">Enquiry Received</h4>
        <p className="text-[0.88rem] sm:text-[0.92rem] font-calibri text-text-muted max-w-xs leading-relaxed mb-2">
          Our team will respond to <strong>{form.email}</strong> within one business day.
        </p>
        <p className="text-[0.72rem] sm:text-[0.75rem] text-silver-dark mb-7">
          Urgent? WhatsApp {COMPANY.phone}
        </p>
        <button onClick={() => { setForm(INITIAL); setStatus('idle') }} className="btn-outline text-[0.7rem]">
          New Enquiry
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate
          className="bg-warm-white border border-silver/20 p-5 sm:p-8 lg:p-10">

      {/* Name + Company */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
        <Field label="Full Name *"  name="name"    type="text"  placeholder="Your name"       value={form.name}    onChange={handleChange} error={errors.name} />
        <Field label="Company *"    name="company" type="text"  placeholder="Organisation"    value={form.company} onChange={handleChange} error={errors.company} />
      </div>

      {/* Email + Country */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
        <Field label="Email *"   name="email"   type="email" placeholder="you@company.com"  value={form.email}   onChange={handleChange} error={errors.email} />
        <Field label="Country"   name="country" type="text"  placeholder="Country"          value={form.country} onChange={handleChange} />
      </div>

      {/* Product */}
      <div className="mb-3 sm:mb-4">
        <label className="block text-[0.65rem] sm:text-[0.68rem] font-calibri tracking-[0.16em] uppercase
                           text-silver-dark font-semibold mb-1.5">
          Product *
        </label>
        <select name="product" value={form.product} onChange={handleChange}
                className={cn(
                  'w-full border bg-cream px-3 sm:px-3.5 py-2.5 font-calibri text-[0.88rem] sm:text-[0.9rem]',
                  'text-dark font-light outline-none focus:border-gold transition-colors',
                  errors.product ? 'border-red-400' : 'border-beige-mid'
                )}>
          {PRODUCT_OPTIONS.map(opt => (
            <option key={opt} value={opt === 'Select a product' ? '' : opt}>{opt}</option>
          ))}
        </select>
        {errors.product && <p className="text-[0.65rem] font-calibri text-red-500 mt-1">{errors.product}</p>}
      </div>

      {/* Quantity */}
      <div className="mb-3 sm:mb-4">
        <label className="block text-[0.65rem] sm:text-[0.68rem] font-calibri tracking-[0.16em] uppercase
                           text-silver-dark font-semibold mb-1.5">
          Quantity Required
        </label>
        <input type="text" name="quantity" value={form.quantity} onChange={handleChange}
               placeholder="e.g. 500 kg/month or 5 MT trial batch"
               className="w-full border border-beige-mid bg-cream px-3 sm:px-3.5 py-2.5 font-calibri
                          text-[0.88rem] sm:text-[0.9rem] text-dark font-light outline-none
                          focus:border-gold transition-colors placeholder:text-silver-dark" />
      </div>

      {/* Message */}
      <div className="mb-5 sm:mb-6">
        <label className="block text-[0.65rem] sm:text-[0.68rem] font-calibri tracking-[0.16em] uppercase
                           text-silver-dark font-semibold mb-1.5">
          Technical Requirements
        </label>
        <textarea name="message" value={form.message} onChange={handleChange} rows={3}
                  placeholder="Grade, purity, packaging, delivery timeline…"
                  className="w-full border border-beige-mid bg-cream px-3 sm:px-3.5 py-2.5 font-calibri
                             text-[0.88rem] sm:text-[0.9rem] text-dark font-light outline-none
                             focus:border-gold transition-colors resize-none placeholder:text-silver-dark" />
      </div>

      {status === 'error' && (
        <p className="text-[0.72rem] sm:text-[0.75rem] text-red-500 mb-4">
          Something went wrong. Email us at {COMPANY.email}
        </p>
      )}

      <button type="submit" disabled={status === 'loading'}
              className={cn(
                'w-full py-3 sm:py-3.5 font-sans text-[0.68rem] sm:text-[0.7rem] tracking-[0.18em]',
                'uppercase font-medium bg-dark text-warm-white transition-colors',
                status === 'loading' ? 'opacity-60 cursor-not-allowed' : 'hover:bg-charcoal'
              )}>
        {status === 'loading' ? 'Submitting…' : 'Submit Enquiry'}
      </button>

      <p className="text-[0.68rem] sm:text-[0.72rem] font-calibri text-silver-dark text-center mt-3 sm:mt-4">
        All enquiries treated with strict confidentiality.
      </p>
    </form>
  )
}

function Field({ label, name, type, placeholder, value, onChange, error }: {
  label: string; name: string; type: string; placeholder: string
  value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; error?: string
}) {
  return (
    <div>
      <label className="block text-[0.65rem] sm:text-[0.68rem] font-calibri tracking-[0.16em] uppercase
                         text-silver-dark font-semibold mb-1.5">
        {label}
      </label>
      <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder}
             className={cn(
               'w-full border bg-cream px-3 sm:px-3.5 py-2.5 font-calibri',
               'text-[0.88rem] sm:text-[0.9rem] text-dark font-light outline-none',
               'focus:border-gold transition-colors placeholder:text-silver-dark',
               error ? 'border-red-400' : 'border-beige-mid'
             )} />
      {error && <p className="text-[0.65rem] font-calibri text-red-500 mt-1">{error}</p>}
    </div>
  )
}
