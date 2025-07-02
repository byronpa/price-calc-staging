"use client"

import { useQuote } from "@/context/quote-context"
import { useIsMobile } from "@/hooks/use-mobile"

interface ProgressIndicatorProps {
  currentStep?: number
  totalSteps?: number
}

export function ProgressIndicator({ currentStep, totalSteps }: ProgressIndicatorProps = {}) {
  const { state } = useQuote()
  const isMobile = useIsMobile()

  const step = currentStep || state.currentStep
  const total = totalSteps || 6

  const steps = [
    { number: 1, title: "Customer Info", description: "Contact details" },
    { number: 2, title: "Building Type", description: "Select product" },
    { number: 3, title: "Dimensions", description: "Size & specs" },
    { number: 4, title: "Options", description: "Upgrades" },
    { number: 5, title: "Pricing", description: "Review costs" },
    { number: 6, title: "Final Quote", description: "Complete" },
  ]

  if (isMobile) {
    return (
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-medium text-gray-600">
            Step {step} of {total}
          </span>
          <span className="text-sm text-gray-500">{Math.round((step / total) * 100)}% Complete</span>
        </div>

        <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300 ease-in-out"
            style={{ width: `${(step / total) * 100}%` }}
          />
        </div>

        <div className="text-center">
          <h3 className="font-semibold text-gray-900">{steps[step - 1]?.title}</h3>
          <p className="text-sm text-gray-600">{steps[step - 1]?.description}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        {steps.map((stepItem, index) => (
          <div key={stepItem.number} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                  stepItem.number < step
                    ? "bg-green-600 text-white"
                    : stepItem.number === step
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 text-gray-600"
                }`}
              >
                {stepItem.number < step ? "✓" : stepItem.number}
              </div>
              <div className="mt-2 text-center">
                <div className="text-sm font-medium text-gray-900">{stepItem.title}</div>
                <div className="text-xs text-gray-500">{stepItem.description}</div>
              </div>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-4 transition-colors ${
                  stepItem.number < step ? "bg-green-600" : "bg-gray-200"
                }`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
