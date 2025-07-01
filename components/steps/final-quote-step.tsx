"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { useQuote } from "@/context/quote-context"
import { Download, Send, FileText } from "lucide-react"
import { generateQuotePDF } from "@/utils/pdf-generator"
import { useToast } from "@/hooks/use-toast"

export function FinalQuoteStep() {
  const { state, dispatch } = useQuote()
  const { toast } = useToast()
  const [notes, setNotes] = useState(state.notes || "")
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)
  const [isSubmittingWorkOrder, setIsSubmittingWorkOrder] = useState(false)

  const handleNotesChange = (value: string) => {
    setNotes(value)
    dispatch({ type: "SET_NOTES", payload: value })
  }

  const handleGeneratePDF = async () => {
    setIsGeneratingPDF(true)
    try {
      const quoteData = {
        customer: {
          firstName: state.customer.firstName || '',
          lastName: state.customer.lastName || '',
          company: state.customer.company,
          phone: state.customer.phone || '',
          email: state.customer.email || '',
          address: state.customer.address || '',
          city: state.customer.city || '',
          state: state.customer.state || '',
          zip: state.customer.zip || '',
        },
        salesRep: {
          name: state.salesRep.name || '',
          phone: state.salesRep.phone || '',
          email: state.salesRep.email || '',
        },
        product: state.product ? {
          name: state.product.name,
          basePrice: state.product.basePrice,
          bedrooms: state.product.bedrooms,
          bathrooms: state.product.bathrooms,
        } : undefined,
        selectedProductType: state.selectedProductType,
        dimensions: state.dimensions && state.dimensions.width && state.dimensions.length && state.dimensions.wallHeight ? {
          width: state.dimensions.width,
          length: state.dimensions.length,
          wallHeight: state.dimensions.wallHeight,
        } : undefined,
        options: state.options,
        delivery: state.delivery ? {
          name: state.delivery.name,
          distance: 0, // Default distance since DeliveryOption doesn't have distance
        } : undefined,
        pricing: state.pricing ? {
          subtotal: state.pricing.subtotal || 0,
          deliveryPrice: state.pricing.deliveryPrice || 0,
          taxRate: state.pricing.taxRate || 0,
          taxAmount: state.pricing.taxAmount || 0,
          discount: state.pricing.discount,
          discountAmount: state.pricing.discountAmount,
          total: state.pricing.total || 0,
        } : undefined,
        rto: state.rto ? {
          enabled: state.rto.enabled || false,
          downPayment: state.rto.downPayment,
          monthlyPayment: state.rto.monthlyPayment,
          term: state.rto.term,
          interestRate: state.rto.interestRate,
          totalOfPayments: state.rto.totalOfPayments,
        } : undefined,
        notes: state.notes,
      }
      await generateQuotePDF(quoteData)
      toast({
        title: "PDF Generated",
        description: "Quote PDF has been generated and print dialog opened.",
      })
    } catch (error) {
      console.error("Error generating PDF:", error)
      toast({
        title: "PDF Generation Failed",
        description: "There was an error generating the PDF. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsGeneratingPDF(false)
    }
  }

  const handleSubmitWorkOrder = async () => {
    setIsSubmittingWorkOrder(true)
    try {
      // Work order submission logic would go here
      console.log("Submitting work order...")
      await new Promise((resolve) => setTimeout(resolve, 2000)) // Simulate submission
      toast({
        title: "Work Order Submitted",
        description: "Work order has been sent to customer and operations team.",
      })
    } catch (error) {
      console.error("Error submitting work order:", error)
      toast({
        title: "Submission Failed",
        description: "There was an error submitting the work order. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmittingWorkOrder(false)
    }
  }

  const handleBack = () => {
    dispatch({ type: "SET_STEP", payload: 5 })
  }

  const handleStartNew = () => {
    dispatch({ type: "RESET_QUOTE" })
  }

  const getProductTypeLabel = () => {
    switch (state.selectedProductType) {
      case "tiny-homes":
        return "Finished Tiny Home"
      case "cabin-shells":
        return "Cabin Shell"
      case "animal-shelters":
        return "Animal Shelter"
      case "sheds":
        return "Shed"
      default:
        return "Building"
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Final Quote Summary</h2>
        <p className="text-gray-600">Review and finalize your building quote</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Quote Details */}
        <div className="space-y-6">
          {/* Customer Information */}
          <Card>
            <CardHeader>
              <CardTitle>Customer Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Name:</span>
                <span className="font-semibold">
                  {state.customer.firstName} {state.customer.lastName}
                </span>
              </div>
              {state.customer.company && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Company:</span>
                  <span className="font-semibold">{state.customer.company}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Phone:</span>
                <span className="font-semibold">{state.customer.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Email:</span>
                <span className="font-semibold">{state.customer.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Address:</span>
                <span className="font-semibold text-right">
                  {state.customer.address}
                  <br />
                  {state.customer.city}, {state.customer.state} {state.customer.zip}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Sales Rep Information */}
          <Card>
            <CardHeader>
              <CardTitle>Sales Representative</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Name:</span>
                <span className="font-semibold">{state.salesRep.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Phone:</span>
                <span className="font-semibold">{state.salesRep.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Email:</span>
                <span className="font-semibold">{state.salesRep.email}</span>
              </div>
            </CardContent>
          </Card>

          {/* Building Specifications */}
          <Card>
            <CardHeader>
              <CardTitle>Building Specifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Model:</span>
                <span className="font-semibold">{state.product?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Type:</span>
                <Badge variant="secondary">{getProductTypeLabel()}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Dimensions:</span>
                <span className="font-semibold">
                  {state.dimensions?.width || 0}' × {state.dimensions?.length || 0}' ×{" "}
                  {state.dimensions?.wallHeight || 0}'
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Square Footage:</span>
                <span className="font-semibold">
                  {state.dimensions ? (state.dimensions.width || 0) * (state.dimensions.length || 0) : 0} sq ft
                </span>
              </div>
              {state.product && state.product.bedrooms > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Bed/Bath:</span>
                  <span className="font-semibold">
                    {state.product.bedrooms} Bed / {state.product.bathrooms} Bath
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Selected Options */}
          {state.options.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Selected Options</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {state.options.map((option) => (
                    <div key={option.id} className="flex justify-between">
                      <span className="text-gray-600">{option.name}:</span>
                      <span className="font-semibold">+${option.price.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Delivery Information */}
          {state.delivery && (
            <Card>
              <CardHeader>
                <CardTitle>Delivery Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Method:</span>
                  <span className="font-semibold">{state.delivery.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Cost:</span>
                  <span className="font-semibold">
                    {(state.pricing?.deliveryPrice || 0) === 0
                      ? "Free"
                      : `$${(state.pricing?.deliveryPrice || 0).toLocaleString()}`}
                  </span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Pricing Summary and Actions */}
        <div className="space-y-6">
          {/* Final Pricing */}
          <Card>
            <CardHeader>
              <CardTitle>Final Pricing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span>Base Price:</span>
                <span className="font-semibold">
                  $
                  {(
                    (state.pricing?.subtotal || 0) -
                    (state.pricing?.deliveryPrice || 0) -
                    state.options.reduce((sum, opt) => sum + opt.price, 0)
                  ).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Options & Upgrades:</span>
                <span className="font-semibold">
                  ${state.options.reduce((sum, opt) => sum + opt.price, 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Delivery:</span>
                <span className="font-semibold">${(state.pricing?.deliveryPrice || 0).toLocaleString()}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-semibold">${(state.pricing?.subtotal || 0).toLocaleString()}</span>
              </div>
              {(state.pricing?.discount || 0) > 0 && (
                <div className="flex justify-between text-red-600">
                  <span>Discount ({state.pricing?.discount || 0}%):</span>
                  <span>-${(state.pricing?.discountAmount || 0).toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Tax ({state.pricing?.taxRate || 0}%):</span>
                <span className="font-semibold">${(state.pricing?.taxAmount || 0).toLocaleString()}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-xl font-bold">
                <span>TOTAL:</span>
                <span className="text-green-600">${(state.pricing?.total || 0).toLocaleString()}</span>
              </div>
            </CardContent>
          </Card>

          {/* RTO Information */}
          {state.rto?.enabled && (
            <Card>
              <CardHeader>
                <CardTitle>Rent-to-Own Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Down Payment:</span>
                  <span className="font-semibold">${(state.rto?.downPayment || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Monthly Payment:</span>
                  <span className="font-semibold">${(state.rto?.monthlyPayment || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Term:</span>
                  <span className="font-semibold">{state.rto?.term || 0} months</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Interest Rate:</span>
                  <span className="font-semibold">{state.rto?.interestRate || 0}%</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Total of Payments:</span>
                  <span>${(state.rto?.totalOfPayments || 0).toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Notes */}
          <Card>
            <CardHeader>
              <CardTitle>Additional Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <Label htmlFor="notes">Internal Notes (for work order)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => handleNotesChange(e.target.value)}
                placeholder="Add any special instructions, customer requests, or internal notes..."
                rows={4}
              />
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                onClick={handleGeneratePDF}
                disabled={isGeneratingPDF}
                className="w-full bg-transparent"
                variant="outline"
              >
                <Download className="w-4 h-4 mr-2" />
                {isGeneratingPDF ? "Generating PDF..." : "Download Quote PDF"}
              </Button>

              <Button onClick={handleSubmitWorkOrder} disabled={isSubmittingWorkOrder} className="w-full">
                <Send className="w-4 h-4 mr-2" />
                {isSubmittingWorkOrder ? "Submitting..." : "Submit Work Order"}
              </Button>

              <div className="text-xs text-gray-500 text-center">
                Work order will be sent to customer and operations team
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex justify-between">
        <Button variant="outline" onClick={handleBack}>
          Back: Pricing & Delivery
        </Button>
        <div className="space-x-2">
          <Button variant="outline" onClick={handleStartNew}>
            <FileText className="w-4 h-4 mr-2" />
            Start New Quote
          </Button>
        </div>
      </div>
    </div>
  )
}
