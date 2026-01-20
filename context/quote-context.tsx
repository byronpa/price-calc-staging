"use client"

import type { ReactNode } from "react"
import type React from "react"
import { createContext, useCallback, useContext, useReducer } from "react"
import type {
  BuildingDimensions,
  CustomerInfo,
  DealFields,
  DeliveryOption,
  ProductModel,
  PricingDetails,
  QuoteOption,
  RTODetails,
  SalesRepInfo,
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
  estimateCloseDate: string
  buildType: "fully-finished" | "partial" | "shell" // Add build type
  certifiedBuild: boolean // Add certified build flag
  rushBuild: boolean // Add rush build flag
  customSize?: boolean
  dealFields: Partial<DealFields>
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
  | { type: "SET_ESTIMATE_CLOSE_DATE"; payload: string }
  | { type: "SET_BUILD_TYPE"; payload: "fully-finished" | "partial" | "shell" } // Add build type action
  | { type: "SET_CERTIFIED_BUILD"; payload: boolean } // Add certified build action
  | { type: "SET_RUSH_BUILD"; payload: boolean } // Add rush build action
  | { type: "SET_CUSTOM_SIZE"; payload: boolean }
  | { type: "SET_DEAL_FIELDS"; payload: Partial<DealFields> }
  | { type: "RESET_QUOTE" }

const initialState: QuoteState = {
  currentStep: 0,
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
  estimateCloseDate: "",
  buildType: "fully-finished", // Default to fully finished
  certifiedBuild: false, // Default to false
  rushBuild: false, // Default to false
  customSize: false,
  dealFields: {},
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
    case "SET_ESTIMATE_CLOSE_DATE":
      return { ...state, estimateCloseDate: action.payload }
    case "SET_BUILD_TYPE":
      return { ...state, buildType: action.payload, options: [] } // Clear options when build type changes
    case "SET_CERTIFIED_BUILD":
      return { ...state, certifiedBuild: action.payload }
    case "SET_RUSH_BUILD":
      return { ...state, rushBuild: action.payload }
    case "SET_CUSTOM_SIZE":
      return { ...state, customSize: action.payload }
    case "SET_DEAL_FIELDS":
      return { ...state, dealFields: { ...state.dealFields, ...action.payload } }
    case "RESET_QUOTE":
      // Preserve salesRep so they don't have to re-select after a reset
      return { ...initialState, salesRep: state.salesRep }
    default:
      return state
  }
}

/* ------------- Validation helpers ------------- */
function isValidEmail(email = "") {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function isCustomerInfoComplete(state: QuoteState) {
  const { customer, salesRep } = state
  return (
    !!customer.firstName?.trim() &&
    !!customer.lastName?.trim() &&
    !!customer.address?.trim() &&
    !!customer.city?.trim() &&
    !!customer.state &&
    !!customer.zip?.trim() &&
    !!customer.phone?.trim() &&
    !!customer.email?.trim() &&
    !!salesRep.name?.trim() &&
    !!salesRep.phone?.trim() &&
    !!salesRep.email?.trim() &&
    isValidEmail(customer.email) &&
    isValidEmail(salesRep.email)
  )
}

function isProductTypeComplete(state: QuoteState) {
  return state.selectedProductType !== ""
}

function isModelSelectionComplete(state: QuoteState) {
  return state.product !== null
}

function getMaxAllowedStep(state: QuoteState): number {
  if (!isCustomerInfoComplete(state)) return 0
  if (!isModelSelectionComplete(state)) return 1
  // If custom size is not selected, skip Options (step 3)
  if (!state.customSize) {
    return Math.max(state.currentStep, 4)
  }
  return 5
}

/* ------------- Context ------------- */
const QuoteContext = createContext<{
  state: QuoteState
  dispatch: React.Dispatch<QuoteAction>
  // helpers
  isCustomerInfoComplete: () => boolean
  isProductTypeComplete: () => boolean
  isModelSelectionComplete: () => boolean
  getMaxAllowedStep: () => number
} | null>(null)

export function QuoteProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(quoteReducer, initialState)

  /* Memoised helper wrappers so components can call them via hook */
  const memoisedIsCustomerInfoComplete = useCallback(() => isCustomerInfoComplete(state), [state])
  const memoisedIsProductTypeComplete = useCallback(() => isProductTypeComplete(state), [state])
  const memoisedIsModelSelectionComplete = useCallback(() => isModelSelectionComplete(state), [state])
  const memoisedGetMaxAllowedStep = useCallback(() => getMaxAllowedStep(state), [state])

  return (
    <QuoteContext.Provider
      value={{
        state,
        dispatch,
        isCustomerInfoComplete: memoisedIsCustomerInfoComplete,
        isProductTypeComplete: memoisedIsProductTypeComplete,
        isModelSelectionComplete: memoisedIsModelSelectionComplete,
        getMaxAllowedStep: memoisedGetMaxAllowedStep,
      }}
    >
      {children}
    </QuoteContext.Provider>
  )
}

export function useQuote() {
  const context = useContext(QuoteContext)
  if (!context) {
    throw new Error("useQuote must be used within a QuoteProvider")
  }
  return context
}
