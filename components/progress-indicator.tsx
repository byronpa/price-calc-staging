"use client"

import { useQuote } from "@/context/quote-context"
import { useIsMobile } from "@/hooks/use-mobile"

interface ProgressIndicatorProps {
  currentStep?: number
  totalSteps?: number
}

export function ProgressIndicator({ currentStep, totalSteps }: ProgressIndicatorProps = {}) {
  const { state, dispatch, getMaxAllowedStep } = useQuote()
  const isMobile = useIsMobile()

  const step = currentStep || state.currentStep
  const total = totalSteps || 5
  const maxAllowedStep = getMaxAllowedStep()

  const steps = [
    { number: 0, title: "Customer Info", description: "customer info", key: "customer-info" },
    { number: 1, title: "Model Selection", description: "Choose model", key: "model-selection" },
    { number: 2, title: "Dimensions & Colors", description: "Size & specs", key: "dimensions" },
    { number: 3, title: "Options", description: "Upgrades (custom only)", key: "options" },
    { number: 4, title: "Pricing", description: "Review costs", key: "pricing" },
    { number: 5, title: "Final Quote", description: "Complete", key: "final-quote" },
  ]

  // Compute visible steps: hide Options (3) unless custom size is enabled
  const visibleSteps = steps.filter((s) => !(s.number === 3 && !state.customSize))
  const currentStepMeta = steps.find((s) => s.number === step)

  const handleStepClick = (stepNumber: number) => {
    // Only allow navigation to steps that meet validation requirements
    if (stepNumber <= maxAllowedStep) {
      dispatch({
        type: "SET_STEP",
        payload: stepNumber,
      })
    }
  }

  const isStepClickable = (stepNumber: number) => {
    // Hide Options step (3) unless custom size is enabled
    if (stepNumber === 3 && !state.customSize) return false
    return stepNumber <= maxAllowedStep
  }

  if (isMobile) {
    // Calculate current step index in visible steps
    const currentVisibleIndex = visibleSteps.findIndex(s => s.number === step)
    const currentStepNumber = currentVisibleIndex >= 0 ? currentVisibleIndex + 1 : step + 1
    const totalVisibleSteps = visibleSteps.length
    
    return (
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-medium text-gray-600">
            Step {currentStepNumber} of {totalVisibleSteps}
          </span>
          <span className="text-sm text-gray-500">{Math.round(((currentStepNumber - 1) / (totalVisibleSteps - 1)) * 100)}% Complete</span>
        </div>

        <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300 ease-in-out"
            style={{ width: `${(currentStepNumber / totalVisibleSteps) * 100}%` }}
          />
        </div>

        <div className="text-center">
          <h3 className="font-semibold text-gray-900">{currentStepMeta?.title}</h3>
          <p className="text-sm text-gray-600">{currentStepMeta?.description}</p>
        </div>

        {/* Mobile Step Navigation */}
        <div className="flex justify-center mt-4 space-x-2">
          {visibleSteps.map((stepItem) => (
            <button
              key={stepItem.number}
              onClick={() => handleStepClick(stepItem.number)}
              disabled={!isStepClickable(stepItem.number)}
              className={`w-3 h-3 rounded-full transition-all ${
                stepItem.number < step
                  ? "bg-green-600 cursor-pointer hover:bg-green-700"
                  : stepItem.number === step
                    ? "bg-blue-600"
                    : isStepClickable(stepItem.number)
                      ? "bg-gray-300 cursor-pointer hover:bg-gray-400"
                      : "bg-gray-200 cursor-not-allowed"
              }`}
              title={`${stepItem.title} - ${stepItem.description}`}
            />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        {visibleSteps.map((stepItem, index) => (
          <div key={stepItem.number} className="flex items-center">
            <div className="flex flex-col items-center">
              <button
                onClick={() => handleStepClick(stepItem.number)}
                disabled={!isStepClickable(stepItem.number)}
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                  stepItem.number < step
                    ? "bg-green-600 text-white cursor-pointer hover:bg-green-700"
                    : stepItem.number === step
                      ? "bg-blue-600 text-white"
                      : isStepClickable(stepItem.number)
                        ? "bg-gray-200 text-gray-600 cursor-pointer hover:bg-gray-300"
                        : "bg-gray-200 text-gray-600 cursor-not-allowed"
                } ${isStepClickable(stepItem.number) ? "hover:scale-105" : ""}`}
                title={isStepClickable(stepItem.number) ? `Go to ${stepItem.title}` : `Complete previous steps first`}
              >
                {stepItem.number < step ? "✓" : index + 1}
              </button>
              <div className="mt-2 text-center">
                <div className="text-sm font-medium text-gray-900">{stepItem.title}</div>
                <div className="text-xs text-gray-500">{stepItem.description}</div>
              </div>
            </div>
            {index < visibleSteps.length - 1 && (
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
