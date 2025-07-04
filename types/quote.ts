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
  required?: boolean
  selected: boolean
  description?: string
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
  customer: CustomerInfo
  salesRep: SalesRepInfo
  product: ProductModel
  dimensions: BuildingDimensions
  options: QuoteOption[]
  delivery: DeliveryOption | null
  pricing: PricingDetails
  rto: RTODetails
  notes: string
  createdAt: Date
}

export interface WorkOrder extends Quote {
  status: "draft" | "submitted" | "approved" | "in-production" | "completed"
}
