"use client"

import type React from "react"
import { createContext, useContext, useReducer, type ReactNode } from "react"
import type {
  CustomerInfo,
  SalesRepInfo,
  ProductModel,
  BuildingDimensions,
  QuoteOption,
  DeliveryOption,
  PricingDetails,
  RTODetails,
} from "@/types/quote"

interface QuoteState {
  currentStep: number
  customer: Partial<CustomerInfo>
  salesRep: Partial<SalesRepInfo>
  selectedProductType: string
  product: ProductModel | null
  dimensions: Partial<BuildingDimensions>
  options: QuoteOption[]
  delivery: DeliveryOption | null
  pricing: Partial<PricingDetails>
  rto: Partial<RTODetails>
  notes: string
}

type QuoteAction =
  | { type: "SET_STEP"; payload: number }
  | { type: "SET_CUSTOMER"; payload: Partial<CustomerInfo> }
  | { type: "SET_SALES_REP"; payload: Partial<SalesRepInfo> }
  | { type: "SET_PRODUCT_TYPE"; payload: string }
  | { type: "SET_PRODUCT"; payload: ProductModel }
  | { type: "SET_DIMENSIONS"; payload: Partial<BuildingDimensions> }
  | { type: "SET_OPTIONS"; payload: QuoteOption[] }
  | { type: "SET_DELIVERY"; payload: DeliveryOption | null }
  | { type: "SET_PRICING"; payload: Partial<PricingDetails> }
  | { type: "SET_RTO"; payload: Partial<RTODetails> }
  | { type: "SET_NOTES"; payload: string }
  | { type: "RESET_QUOTE" }

const initialState: QuoteState = {
  currentStep: 0,
  customer: {},
  salesRep: {},
  selectedProductType: "",
  product: null,
  dimensions: {},
  options: [],
  delivery: null,
  pricing: {},
  rto: { enabled: false },
  notes: "",
}

function quoteReducer(state: QuoteState, action: QuoteAction): QuoteState {
  switch (action.type) {
    case "SET_STEP":
      return { ...state, currentStep: action.payload }
    case "SET_CUSTOMER":
      return { ...state, customer: { ...state.customer, ...action.payload } }
    case "SET_SALES_REP":
      return { ...state, salesRep: { ...state.salesRep, ...action.payload } }
    case "SET_PRODUCT_TYPE":
      return { ...state, selectedProductType: action.payload, product: null }
    case "SET_PRODUCT":
      return { ...state, product: action.payload }
    case "SET_DIMENSIONS":
      return { ...state, dimensions: { ...state.dimensions, ...action.payload } }
    case "SET_OPTIONS":
      return { ...state, options: action.payload }
    case "SET_DELIVERY":
      return { ...state, delivery: action.payload }
    case "SET_PRICING":
      return { ...state, pricing: { ...state.pricing, ...action.payload } }
    case "SET_RTO":
      return { ...state, rto: { ...state.rto, ...action.payload } }
    case "SET_NOTES":
      return { ...state, notes: action.payload }
    case "RESET_QUOTE":
      return { ...initialState, salesRep: state.salesRep }
    default:
      return state
  }
}

const QuoteContext = createContext<{
  state: QuoteState
  dispatch: React.Dispatch<QuoteAction>
} | null>(null)

export function QuoteProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(quoteReducer, initialState)

  return <QuoteContext.Provider value={{ state, dispatch }}>{children}</QuoteContext.Provider>
}

export function useQuote() {
  const context = useContext(QuoteContext)
  if (!context) {
    throw new Error("useQuote must be used within a QuoteProvider")
  }
  return context
}
