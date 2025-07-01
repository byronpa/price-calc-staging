"use client"

import { useQuote } from "@/context/quote-context"
import { Check, User, Home, Ruler, Settings, DollarSign, FileText } from "lucide-react"

const steps = [
  { id: 0, name: "Customer Info", icon: User },
  { id: 1, name: "Product Type", icon: Home },
  { id: 2, name: "Model Selection", icon: Home },
  { id: 3, name: "Dimensions", icon: Ruler },
  { id: 4, name: "Options", icon: Settings },
  { id: 5, name: "Pricing", icon: DollarSign },
  { id: 6, name: "Final Quote", icon: FileText },
]

export function ProgressIndicator() {
  const { state } = useQuote()

  return (
    <div className="w-full">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = state.currentStep > step.id
          const isCurrent = state.currentStep === step.id
          const IconComponent = step.icon

          return (
            <div key={step.id} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`flex items-center justify-center w-8 h-8 md:w-10 md:h-10 rounded-full border-2 transition-colors ${
                    isCompleted
                      ? "bg-green-500 border-green-500 text-white"
                      : isCurrent
                        ? "bg-blue-500 border-blue-500 text-white"
                        : "bg-white border-gray-300 text-gray-400"
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4 md:w-5 md:h-5" />
                  ) : (
                    <IconComponent className="w-4 h-4 md:w-5 md:h-5" />
                  )}
                </div>
                <span
                  className={`mt-1 md:mt-2 text-xs font-medium hidden md:block ${
                    isCompleted || isCurrent ? "text-gray-900" : "text-gray-500"
                  }`}
                >
                  {step.name}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 md:mx-4 ${isCompleted ? "bg-green-500" : "bg-gray-300"}`} />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
