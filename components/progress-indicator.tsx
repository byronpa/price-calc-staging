"use client"

import { useQuote } from "@/context/quote-context"
import { User, Home, Package, Ruler, Settings, DollarSign, FileText } from "lucide-react"

const steps = [
  { id: 0, name: "Customer Info", icon: User },
  { id: 1, name: "Product Type", icon: Home },
  { id: 2, name: "Model Selection", icon: Package },
  { id: 3, name: "Dimensions", icon: Ruler },
  { id: 4, name: "Options", icon: Settings },
  { id: 5, name: "Pricing", icon: DollarSign },
  { id: 6, name: "Final Quote", icon: FileText },
]

export function ProgressIndicator() {
  const { state } = useQuote()
  const currentStep = state.currentStep

  return (
    <div className="w-full bg-white py-6">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between relative">
          {/* Connecting lines */}
          <div
            className="absolute top-4 left-0 right-0 h-0.5 bg-gray-300 -z-10"
            style={{ left: "2rem", right: "2rem" }}
          />

          {steps.map((step, index) => {
            const isActive = step.id === currentStep
            const isCompleted = step.id < currentStep
            const Icon = step.icon

            return (
              <div key={step.id} className="flex flex-col items-center relative z-10">
                {/* Step circle with icon */}
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
                    isActive
                      ? "bg-wv-red border-wv-red text-white"
                      : isCompleted
                        ? "bg-wv-red border-wv-red text-white"
                        : "bg-white border-gray-300 text-gray-500"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>

                {/* Step label - hidden on mobile */}
                <div className="mt-2 text-center hidden sm:block">
                  <div
                    className={`text-sm font-medium whitespace-nowrap ${isActive ? "text-wv-red" : "text-gray-600"}`}
                  >
                    {step.name}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
