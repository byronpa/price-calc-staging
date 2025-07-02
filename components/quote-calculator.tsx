"use client"

import { useQuote } from "@/context/quote-context"
import { ProgressIndicator } from "./progress-indicator"
import { CustomerInfoStep } from "./steps/customer-info-step"
import { BuildingSelectionStep } from "./steps/building-selection-step"
import { BuildingDimensionsStep } from "./steps/building-dimensions-step"
import { OptionsStep } from "./steps/options-step"
import { PricingStep } from "./steps/pricing-step"
import { FinalQuoteStep } from "./steps/final-quote-step"

export function QuoteCalculator() {
  const { state } = useQuote()

  const renderCurrentStep = () => {
    switch (state.currentStep) {
      case 1:
        return <CustomerInfoStep />
      case 2:
        return <BuildingSelectionStep />
      case 3:
        return <BuildingDimensionsStep />
      case 4:
        return <OptionsStep />
      case 5:
        return <PricingStep />
      case 6:
        return <FinalQuoteStep />
      default:
        return <CustomerInfoStep />
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Building Quote Calculator</h1>
        <p className="text-gray-600">Create detailed quotes for custom buildings with options and pricing</p>
      </div>

      <ProgressIndicator currentStep={state.currentStep} totalSteps={6} />
      {renderCurrentStep()}
    </div>
  )
}
