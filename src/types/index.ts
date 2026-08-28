// ─── Product ───────────────────────────────────────────────────────────────
export interface ProductSpec {
  label: string
  value: string
}

export interface Product {
  id: string
  cas: string
  name: string
  grade: string
  gradeType: 'pharma' | 'vet' | 'industrial' | 'bespoke'
  capacity: string
  description: string
  applications: string[]
  specifications: ProductSpec[]
}

// ─── Capability ────────────────────────────────────────────────────────────
export interface Capability {
  id: string
  number: string
  title: string
  description: string
}

// ─── Certification ─────────────────────────────────────────────────────────
export interface Certification {
  id: string
  code: string
  label: string
  detail: string
}

// ─── Stat ──────────────────────────────────────────────────────────────────
export interface Stat {
  value: string
  label: string
}

// ─── RFQ Form ──────────────────────────────────────────────────────────────
export interface RfqFormData {
  name: string
  company: string
  email: string
  country: string
  product: string
  quantity: string
  message: string
}
