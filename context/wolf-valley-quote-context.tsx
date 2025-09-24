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
  isSubmitting: boolean
  workOrderId: string | null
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
  | { type: "SET_SUBMITTING"; payload: boolean }
  | { type: "SET_WORK_ORDER_ID"; payload: string }
  | { type: "RESET_QUOTE" }

const initialState: QuoteState = {
  currentStep: 1,
  customer: {},
  salesRep: {},
  selectedProductType: "tiny-homes",
  product: null,
  dimensions: {},
  options: [],
  delivery: null,
  pricing: {},
  rto: { enabled: false },
  notes: "",
  isSubmitting: false,
  workOrderId: null,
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
    case "SET_SUBMITTING":
      return { ...state, isSubmitting: action.payload }
    case "SET_WORK_ORDER_ID":
      return { ...state, workOrderId: action.payload }
    case "RESET_QUOTE":
      return { ...initialState, salesRep: state.salesRep } // Keep sales rep info
    default:
      return state
  }
}

const WolfValleyQuoteContext = createContext<{
  state: QuoteState
  dispatch: React.Dispatch<QuoteAction>
} | null>(null)

export function WolfValleyQuoteProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(quoteReducer, initialState)

  return <WolfValleyQuoteContext.Provider value={{ state, dispatch }}>{children}</WolfValleyQuoteContext.Provider>
}

export function useWolfValleyQuote() {
  const context = useContext(WolfValleyQuoteContext)
  if (!context) {
    throw new Error("useWolfValleyQuote must be used within a WolfValleyQuoteProvider")
  }
  return context
}
