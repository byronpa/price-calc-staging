"use client"

import { useQuote } from "@/context/quote-context"
import { ProgressIndicator } from "./progress-indicator"
import { ProductTypeStep } from "./steps/product-type-step"
import { ModelSelectionStep } from "./steps/model-selection-step"
import { BuildingDimensionsStep } from "./steps/building-dimensions-step"
import { OptionsStep } from "./steps/options-step"
import { PricingStep } from "./steps/pricing-step"
import { FinalQuoteStep } from "./steps/final-quote-step"
import { CustomerInfoStep } from "./steps/customer-info-step"

export function WolfValleyCalculator() {
  const { state } = useQuote()

  const renderCurrentStep = () => {
    switch (state.currentStep) {
      case 0:
        return <CustomerInfoStep />
      case 1:
        return <ProductTypeStep />
      case 2:
        return <ModelSelectionStep />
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
    <div className="max-w-6xl mx-auto p-6">
      {/* Wolf Valley Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center mb-4">
          <div className="text-3xl font-bold text-blue-600">Wolf Valley Buildings</div>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Custom Building Quote Calculator</h1>
        <p className="text-gray-600">Create detailed quotes for custom structures</p>
      </div>

      <ProgressIndicator />
      {renderCurrentStep()}
    </div>
  )
}
