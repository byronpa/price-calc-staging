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

export interface DealFields {
  hasLand: "yes" | "no" | ""
  timeframe: "0-3" | "4-6" | "7-12" | "13+" | ""
  leadSource: "Expo" | "Call" | "Google" | "Facebook" | "Craigslist" | "Website" | "Chat" | "Walk-in" | "Referral" | "Repeat" | "Other" | "Rep Outbound" | ""
  creditScore: "Bad 300-579" | "Fair 580-669" | "Good 670-739" | "Very Good 740-799" | "Excellent 800-850" | ""
  postalCode: string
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
  galleryUrl?: string // Photo gallery URL
  certifiedBuildPercent?: number // Add certified build percentage per model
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
  isPlumbingOption?: boolean // Add flag to identify plumbing options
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
  certifiedBuildFee?: number // Add certified build fee
  certifiedBuildPercent?: number // Add certified build percentage
  rushBuildFee?: number // Add rush build fee
  rushBuildPercent?: number // Add rush build percentage
  taxRate: number
  taxAmount: number
  total: number
  downPayment: number
  deletions?: {
    finish: boolean
    insulation: boolean
    electrical: boolean
    interior: boolean
  }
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
    baseDimensions: {
      width: number
      length: number
      height: number
    }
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
    certifiedBuildFee?: number
    certifiedBuildPercent?: number
    rushBuildFee?: number
    rushBuildPercent?: number
    total: number
    deletions?: {
      finish: boolean
      insulation: boolean
      electrical: boolean
      interior: boolean
    }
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
  buildType?: "fully-finished" | "partial" | "shell" // Add build type
  certifiedBuild?: boolean // Add certified build flag
  rushBuild?: boolean // Add rush build flag
  customSize?: boolean // Add custom size flag
  dealFields?: DealFields // Deal information fields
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
    certifiedBuildFee?: number
    certifiedBuildPercent?: number
    rushBuildFee?: number
    rushBuildPercent?: number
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
  buildType?: "fully-finished" | "partial" | "shell" // Add build type
  certifiedBuild?: boolean // Add certified build flag
  rushBuild?: boolean // Add rush build flag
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
  | { type: "SET_BUILD_TYPE"; payload: "fully-finished" | "partial" | "shell" } // Add build type action
  | { type: "SET_CERTIFIED_BUILD"; payload: boolean } // Add certified build action
  | { type: "SET_RUSH_BUILD"; payload: boolean } // Add rush build action
  | { type: "RESET" }

/** Options with category ending in '-color' are display-only (e.g. roof/siding/trim colors) and are hidden from quote/PDF. */
export function isColorOption(option: { category?: string }): boolean {
  return Boolean(option.category?.endsWith("-color"))
}

/** Exclude color-only options from final quote and PDF display (they do not affect price). */
export function optionsForQuoteDisplay<T extends { category?: string }>(options: T[]): T[] {
  return options.filter((opt) => !isColorOption(opt))
}
