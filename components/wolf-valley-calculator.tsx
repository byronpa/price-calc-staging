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
import Image from "next/image"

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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-neutral-50 to-stone-50">
      {/* Enhanced Header with Wolf Valley Branding */}
      <div className="bg-white shadow-lg border-b-4 border-wv-navy">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center">
              <Image
                src="/wolf-valley-logo.png"
                alt="Wolf Valley Buildings"
                width={200}
                height={60}
                className="h-16 w-auto"
              />
            </div>

            {/* Title Section */}
            <div className="max-w-6xl mx-auto px-6 py-4">
                <div className="text-center">
                    <h1 className="stellar-heading text-4xl text-wv-navy mb-2">BUILDING QUOTE CALCULATOR</h1>
                    <p className="stellar-body text-wv-gray text-lg">Get an instant quote for your custom building project</p>
                </div>
            </div>
            {/* Contact Info */}
            <div className="hidden md:flex items-center space-x-6 text-sm">
              <div className="flex items-center space-x-2 text-wv-navy">
                <span className="stellar-body">Call us:</span>
                <span className="stellar-subheading text-wv-red">(555) 123-4567</span>
              </div>
              <div className="stellar-body text-wv-gray text-xs">Professional Building Solutions</div>
            </div>
          </div>
        </div>
      </div>

      

      {/* Main Content */}
      <div className="max-w-6xl mx-auto p-6">
        <div className="mb-8">
          <ProgressIndicator />
        </div>

        {/* Step Content with Enhanced Styling */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-8">{renderCurrentStep()}</div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>© 2024 Wolf Valley Buildings. All rights reserved.</p>
          <p className="mt-1">Prices subject to change. Quote valid for 30 days.</p>
        </div>
      </div>
    </div>
  )
}

// Make sure both default and named exports are available
export default WolfValleyCalculator
