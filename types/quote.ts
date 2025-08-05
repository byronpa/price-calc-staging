export interface CustomerInfo {
  firstName: string
  lastName: string
  company?: string
  address: string
  city: string
  state: string
  zip: string
  phone: string
  email: string
}

export interface SalesRepInfo {
  name: string
  phone: string
  email: string
}

export interface ProductModel {
  id: string
  name: string
  basePrice: number
  maxPrice?: number
  productType: "tiny-homes" | "cabin-shells" | "animal-shelters" | "sheds" | "partials"
  description: string
  baseDimensions: {
    width: number
    length: number
    height: number
  }
  squareFootage: number
  bedrooms: number
  bathrooms: number
  features: string[]
  image?: string
}

export interface BuildingDimensions {
  width: number
  length: number
  wallHeight: number
}

export interface BuildingOption {
  id: string
  name: string
  basePrice: number
  category: string
}

export interface QuoteOption {
  id: string
  name: string
  price: number
  category: string
  productTypes: string[]
  selected: boolean
  description?: string
  quantity?: number // Add quantity field
}

export interface DeliveryOption {
  id: string
  name: string
  basePrice: number
  pricePerMile?: number
  description: string
}

export interface PricingDetails {
  subtotal: number
  discount: number
  discountAmount: number
  deliveryPrice: number
  onsiteFee?: number
  onsiteFeePercent?: number
  taxRate: number
  taxAmount: number
  total: number
  downPayment: number
}

export interface RTODetails {
  enabled: boolean
  downPayment: number
  monthlyPayment: number
  term: number
  interestRate: number
  totalOfPayments: number
}

export interface Quote {
  id: string
  createdAt: Date
  customer: {
    firstName: string
    lastName: string
    email: string
    phone: string
    address: string
    city: string
    state: string
    zip: string
    company?: string
  }
  salesRep: {
    name: string
    email: string
    phone: string
  }
  product: {
    id: string
    name: string
    description: string
    basePrice: number
    productType: string
    squareFootage: number
    bedrooms: number
    bathrooms: number
  }
  dimensions: {
    width: number
    length: number
    wallHeight: number
  }
  options: QuoteOption[]
  pricing: {
    subtotal: number
    taxRate: number
    taxAmount: number
    deliveryPrice: number
    onsiteFee?: number
    onsiteFeePercent?: number
    total: number
  }
  rto: {
    enabled: boolean
    downPayment: number
    monthlyPayment: number
    term: number
    interestRate: number
    totalOfPayments: number
  }
  notes?: string
  estimateCloseDate?: string // Add this field
}

export interface WorkOrder extends Quote {
  status: "draft" | "submitted" | "approved" | "in-production" | "completed"
}

export interface QuoteState {
  currentStep: number
  productType: string | null
  product: any | null
  dimensions: {
    width: number
    length: number
    wallHeight: number
  } | null
  options: QuoteOption[]
  customer: {
    firstName: string
    lastName: string
    email: string
    phone: string
    address: string
    city: string
    state: string
    zip: string
    company?: string
  } | null
  salesRep: {
    name: string
    email: string
    phone: string
  } | null
  pricing: {
    subtotal: number
    taxRate: number
    taxAmount: number
    deliveryPrice: number
    onsiteFee?: number
    onsiteFeePercent?: number
    total: number
  } | null
  rto: {
    enabled: boolean
    downPayment: number
    monthlyPayment: number
    term: number
    interestRate: number
    totalOfPayments: number
  } | null
  notes?: string
  estimateCloseDate?: string // Add this field
}

export type QuoteAction =
  | { type: "SET_STEP"; payload: number }
  | { type: "SET_PRODUCT_TYPE"; payload: string }
  | { type: "SET_PRODUCT"; payload: any }
  | { type: "SET_DIMENSIONS"; payload: { width: number; length: number; wallHeight: number } }
  | { type: "SET_OPTIONS"; payload: QuoteOption[] }
  | { type: "SET_CUSTOMER"; payload: QuoteState["customer"] }
  | { type: "SET_SALES_REP"; payload: QuoteState["salesRep"] }
  | { type: "SET_PRICING"; payload: QuoteState["pricing"] }
  | { type: "SET_RTO"; payload: QuoteState["rto"] }
  | { type: "SET_NOTES"; payload: string }
  | { type: "SET_ESTIMATE_CLOSE_DATE"; payload: string } // Add this action
  | { type: "RESET" }
