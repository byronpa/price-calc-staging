"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useQuote } from "@/context/quote-context"
import { Home, Warehouse, BuildingIcon as Barn, Wrench } from "lucide-react"

const productTypes = [
  {
    id: "tiny-homes",
    name: "Tiny Homes",
    description: "Fully finished custom tiny homes with premium interiors",
    icon: Home,
    color: "blue",
    features: ["Complete interior finish", "Premium appliances", "Move-in ready", "11 model options"],
  },
  {
    id: "cabin-shells",
    name: "Cabin Shells",
    description: "Structural shells ready for your custom interior",
    icon: Warehouse,
    color: "green",
    features: ["Structural frame", "Exterior finish", "Windows & doors", "DIY interior ready"],
  },
  {
    id: "animal-shelters",
    name: "Animal Shelters",
    description: "Durable loafing sheds and livestock shelters",
    icon: Barn,
    color: "amber",
    features: ["Weather resistant", "Multiple sizes", "Optional gates", "Tack room available"],
  },
  {
    id: "sheds",
    name: "Sheds & Storage",
    description: "Utility sheds, offices, and storage solutions",
    icon: Wrench,
    color: "purple",
    features: ["Multiple styles", "Office options", "Lofted designs", "Custom sizes"],
  },
]

export function ProductTypeStep() {
  const { state, dispatch } = useQuote()

  const handleProductTypeSelect = (productType: string) => {
    dispatch({ type: "SET_PRODUCT_TYPE", payload: productType })
    dispatch({ type: "SET_STEP", payload: 2 })
  }

  const handleBack = () => {
    dispatch({ type: "SET_STEP", payload: 0 })
  }

  const getColorClasses = (color: string) => {
    const colors = {
      blue: {
        border: "border-blue-200 hover:border-blue-400",
        bg: "bg-blue-50 hover:bg-blue-100",
        icon: "text-blue-600",
        button: "bg-blue-600 hover:bg-blue-700",
      },
      green: {
        border: "border-green-200 hover:border-green-400",
        bg: "bg-green-50 hover:bg-green-100",
        icon: "text-green-600",
        button: "bg-green-600 hover:bg-green-700",
      },
      amber: {
        border: "border-amber-200 hover:border-amber-400",
        bg: "bg-amber-50 hover:bg-amber-100",
        icon: "text-amber-600",
        button: "bg-amber-600 hover:bg-amber-700",
      },
      purple: {
        border: "border-purple-200 hover:border-purple-400",
        bg: "bg-purple-50 hover:bg-purple-100",
        icon: "text-purple-600",
        button: "bg-purple-600 hover:bg-purple-700",
      },
    }
    return colors[color as keyof typeof colors] || colors.blue
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Choose Your Product Type</h3>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Select the type of building that best fits your needs. Each category offers different levels of completion and
          customization options.
        </p>
      </div>

      {/* Product Type Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {productTypes.map((type) => {
          const Icon = type.icon
          const colors = getColorClasses(type.color)

          return (
            <Card
              key={type.id}
              className={`border-2 ${colors.border} ${colors.bg} transition-all duration-200 hover:shadow-lg cursor-pointer group`}
              onClick={() => handleProductTypeSelect(type.id)}
            >
              <CardHeader className="text-center pb-4">
                <div
                  className={`inline-flex items-center justify-center w-16 h-16 rounded-full bg-white shadow-md mb-4 group-hover:scale-110 transition-transform duration-200`}
                >
                  <Icon className={`w-8 h-8 ${colors.icon}`} />
                </div>
                <CardTitle className="text-xl font-bold text-gray-900">{type.name}</CardTitle>
                <p className="text-gray-600 text-sm">{type.description}</p>
              </CardHeader>
              <CardContent className="pt-0">
                <ul className="space-y-2 mb-6">
                  {type.features.map((feature, index) => (
                    <li key={index} className="flex items-center text-sm text-gray-700">
                      <div className={`w-2 h-2 rounded-full ${colors.icon.replace("text-", "bg-")} mr-3`} />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button
                  className={`w-full ${colors.button} text-white font-semibold py-2 shadow-md hover:shadow-lg transition-all duration-200`}
                  onClick={() => handleProductTypeSelect(type.id)}
                >
                  Select {type.name}
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-6">
        <Button variant="outline" onClick={handleBack} size="lg">
          ← Back to Customer Info
        </Button>
        <div className="text-sm text-gray-500 flex items-center">Click any product type to continue</div>
      </div>
    </div>
  )
}
