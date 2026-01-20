"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useQuote } from "@/context/quote-context"
import { Home, Hammer, PawPrint, Warehouse, Wrench } from "lucide-react"

const productTypes = [
  {
    id: "tiny-homes",
    name: "Tiny Homes",
    description: "Complete, move-in ready tiny homes with full interior finishes, appliances, and luxury features",
    icon: Home,
    priceRange: "$55,000 - $185,000",
    features: ["Fully Finished Interior", "Appliances Included", "Move-In Ready", "Luxury Finishes"],
  },
  {
    id: "cabin-shells",
    name: "Cabin Shells",
    description: "Structure only - framed, roofed, and ready for your custom interior finishing",
    icon: Hammer,
    priceRange: "$15,000 - $43,200",
    features: ["Structure Only", "Custom Interior Ready", "DIY Friendly", "Cost Effective"],
  },
  {
    id: "animal-shelters",
    name: "Animal Shelters",
    description: "Loafing sheds and animal shelters designed for livestock and farm animals",
    icon: PawPrint,
    priceRange: "$8,000 - $25,000",
    features: ["Weather Protection", "Durable Construction", "Custom Dimensions", "Optional Gates & Tack"],
  },
  // {
  //   id: "sheds",
  //   name: "Sheds",
  //   description: "Utility sheds, storage buildings, and workshop spaces for all your storage needs",
  //   icon: Warehouse,
  //   priceRange: "$3,000 - $15,000",
  //   features: ["Multiple Styles", "Storage Solutions", "Workshop Ready", "Customizable"],
  // },
  {
    id: "partials",
    name: "Partials",
    description: "Individual services and components - foundation, delivery, setup, and finishing services",
    icon: Wrench,
    priceRange: "$20,000 - $64,800",
    features: ["Foundation Services", "Delivery & Setup", "Site Preparation", "Finishing Work"],
  },
]

export function ProductTypeStep() {
  const { state, dispatch, isCustomerInfoComplete } = useQuote()

  const handleProductTypeSelect = (productType: string) => {
    dispatch({ type: "SET_PRODUCT_TYPE", payload: productType })
  }

  const handleNext = () => {
    if (state.selectedProductType && isCustomerInfoComplete()) {
      dispatch({ type: "SET_STEP", payload: 2 })
    }
  }

  const handleBack = () => {
    dispatch({ type: "SET_STEP", payload: 0 })
  }

  const canProceed = state.selectedProductType && isCustomerInfoComplete()

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="stellar-heading text-2xl text-wv-navy mb-2">Select Product Type</h2>
        <p className="stellar-body text-wv-gray">Choose the product category that best fits your project needs</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {productTypes.map((type) => {
          const IconComponent = type.icon
          return (
            <Card
              key={type.id}
              className={`cursor-pointer transition-all hover:shadow-lg ${
                state.selectedProductType === type.id ? "ring-2 ring-wv-red bg-red-50" : "hover:bg-gray-50"
              }`}
              onClick={() => handleProductTypeSelect(type.id)}
            >
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-wv-red/10 rounded-full w-fit">
                  <IconComponent className="w-8 h-8 text-wv-red" />
                </div>
                <CardTitle className="stellar-subheading text-xl text-wv-navy">{type.name}</CardTitle>
                <div className="stellar-subheading text-lg text-wv-red">{type.priceRange}</div>
              </CardHeader>
              <CardContent>
                <p className="stellar-body text-wv-gray mb-4 text-center">{type.description}</p>
                <ul className="space-y-2">
                  {type.features.map((feature, index) => (
                    <li key={index} className="flex items-center stellar-body text-sm">
                      <div className="w-2 h-2 bg-wv-red rounded-full mr-3 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="flex justify-between">
        <Button variant="outline" onClick={handleBack} className="stellar-button-outline bg-transparent">
          Back: Customer Info
        </Button>
        <Button onClick={handleNext} disabled={!canProceed} className="stellar-button-primary">
          Next: Select Model
        </Button>
      </div>
    </div>
  )
}
