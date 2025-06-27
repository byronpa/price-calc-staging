"use client"

import { useQuote } from "@/context/quote-context"
import { Check } from "lucide-react"

const steps = [
  { id: 0, name: "Customer Info" },
  { id: 1, name: "Product Type" },
  { id: 2, name: "Model" },
  { id: 3, name: "Dimensions" },
  { id: 4, name: "Options" },
  { id: 5, name: "Pricing" },
  { id: 6, name: "Final Quote" },
]

export function ProgressIndicator() {
  const { state } = useQuote()

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <div
              className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
                step.id < state.currentStep
                  ? "bg-green-500 border-green-500 text-white"
                  : step.id === state.currentStep
                    ? "bg-blue-500 border-blue-500 text-white"
                    : "bg-white border-gray-300 text-gray-500"
              }`}
            >
              {step.id < state.currentStep ? (
                <Check className="w-4 h-4" />
              ) : (
                <span className="text-sm font-semibold">{step.id}</span>
              )}
            </div>
            <span
              className={`ml-2 text-sm font-medium ${step.id <= state.currentStep ? "text-gray-900" : "text-gray-500"}`}
            >
              {step.name}
            </span>
            {index < steps.length - 1 && (
              <div className={`flex-1 h-0.5 mx-4 ${step.id < state.currentStep ? "bg-green-500" : "bg-gray-300"}`} />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
