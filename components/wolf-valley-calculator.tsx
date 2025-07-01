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
import { Phone, Mail, MapPin, Globe } from "lucide-react"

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
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center flex-shrink-0">
              <Image
                src="/wolf-valley-logo.png"
                alt="Wolf Valley Buildings"
                width={200}
                height={60}
                className="h-12 sm:h-16 w-auto"
              />
            </div>

            {/* Title Section - Hidden on mobile */}
            <div className="hidden lg:block text-center flex-1 mx-8">
              <h1 className="stellar-heading text-3xl xl:text-4xl text-wv-navy mb-2">BUILDING QUOTE CALCULATOR</h1>
              <p className="stellar-body text-wv-gray text-lg">Get an instant quote for your custom building project</p>
            </div>

            {/* Contact Info - All visible on mobile */}
            <div className="flex flex-col items-end space-y-1 text-xs sm:text-sm">
              {/* Phone */}
              <div className="flex items-center space-x-2 text-wv-navy">
                <Phone className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="stellar-subheading text-wv-red">(682) 233-3085</span>
              </div>

              {/* Email */}
              <div className="flex items-center space-x-2 text-wv-navy">
                <Mail className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="stellar-body text-xs">Connect@Wolfvalleybuildings.com</span>
              </div>

              {/* Address */}
              <div className="flex items-center space-x-2 text-wv-gray">
                <MapPin className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="stellar-body text-xs">3461 FM934, Itasca, TX 76055</span>
              </div>

              {/* Website */}
              <div className="flex items-center space-x-2 text-wv-gray">
                <Globe className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="stellar-body text-xs">Wolfvalleybuildings.com</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto p-4 sm:p-6">
        <div className="mb-6 sm:mb-8">
          <ProgressIndicator />
        </div>

        {/* Step Content with Enhanced Styling */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-4 sm:p-8">{renderCurrentStep()}</div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p> © 2024 Wolf Valley Buildings. All rights reserved.</p>
          <p className="mt-1">Prices subject to change. Quote valid for 30 days.</p>
        </div>
      </div>
    </div>
  )
}

export default WolfValleyCalculator
