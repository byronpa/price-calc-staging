"use client"

import { QuoteProvider } from "@/context/quote-context"
import { WolfValleyQuoteProvider } from "@/context/wolf-valley-quote-context"
import { ProductTypeStep } from "@/components/steps/product-type-step"
import { ModelSelectionStep } from "@/components/steps/model-selection-step"
import { BuildingDimensionsStep } from "@/components/steps/building-dimensions-step"
import { OptionsStep } from "@/components/steps/options-step"
import { PricingStep } from "@/components/steps/pricing-step"
import { FinalQuoteStep } from "@/components/steps/final-quote-step"
import { ProgressIndicator } from "@/components/progress-indicator"
import { useQuote } from "@/context/quote-context"

function QuoteCalculatorContent() {
  const { state } = useQuote()

  const renderStep = () => {
    switch (state.currentStep) {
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
        return <ProductTypeStep />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Wolf Valley Buildings</h1>
            <p className="text-lg text-gray-600">Custom Building Quote Calculator</p>
          </div>

          {/* Progress Indicator */}
          <ProgressIndicator currentStep={state.currentStep} totalSteps={6} />

          {/* Step Content */}
          <div className="bg-white rounded-lg shadow-lg p-6 md:p-8">{renderStep()}</div>
        </div>
      </div>
    </div>
  )
}

export function QuoteCalculator() {
  return (
    <QuoteProvider>
      <WolfValleyQuoteProvider>
        <QuoteCalculatorContent />
      </WolfValleyQuoteProvider>
    </QuoteProvider>
  )
}
