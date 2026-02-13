"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { useWolfValleyQuote } from "@/context/wolf-valley-quote-context"
import { submitToHubSpot } from "@/utils/hubspot-integration"
import { generateQuotePDF } from "@/utils/pdf-generator"
import { Download, CheckCircle } from "lucide-react"
import { optionsForQuoteDisplay } from "@/types/quote"

export function WorkOrderStep() {
  const { state, dispatch } = useWolfValleyQuote()
  const [notes, setNotes] = useState(state.notes)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)

  const selectedOptions = state.options.filter((opt) => opt.selected)
  const displayOptions = optionsForQuoteDisplay(selectedOptions)

  const handleNotesChange = (value: string) => {
    setNotes(value)
    dispatch({ type: "SET_NOTES", payload: value })
  }

  const handleSubmitWorkOrder = async () => {
    dispatch({ type: "SET_SUBMITTING", payload: true })

    try {
      // Create work order object
      const workOrder = {
        id: `WV-${Date.now()}`,
        customer: state.customer,
        salesRep: state.salesRep,
        product: state.product,
        dimensions: state.dimensions,
        options: selectedOptions,
        delivery: state.delivery,
        pricing: state.pricing,
        rto: state.rto,
        notes: notes,
        createdAt: new Date(),
        status: "submitted" as const,
      }

      // Submit to HubSpot
      const hubspotData = {
        firstName: state.customer.firstName || "",
        lastName: state.customer.lastName || "",
        email: state.customer.email || "",
        phone: state.customer.phone || "",
        company: state.customer.company,
        address: state.customer.address,
        city: state.customer.city,
        state: state.customer.state,
        zip: state.customer.zip,
        productInterest: state.product?.name,
        quoteTotal: state.pricing.total,
        salesRep: state.salesRep.name,
        notes: notes,
      }

      const hubspotResult = await submitToHubSpot(hubspotData, workOrder)

      if (hubspotResult.success) {
        dispatch({ type: "SET_WORK_ORDER_ID", payload: workOrder.id })
        setIsSubmitted(true)
      } else {
        throw new Error("Failed to submit to HubSpot")
      }
    } catch (error) {
      console.error("Submission error:", error)
      alert("There was an error submitting the work order. Please try again.")
    } finally {
      dispatch({ type: "SET_SUBMITTING", payload: false })
    }
  }

  const handleGeneratePDF = async () => {
    setIsGeneratingPDF(true)
    try {
      const workOrder = {
        id: state.workOrderId || `WV-${Date.now()}`,
        customer: state.customer,
        salesRep: state.salesRep,
        product: state.product!,
        dimensions: state.dimensions,
        options: selectedOptions,
        delivery: state.delivery,
        pricing: state.pricing,
        rto: state.rto,
        notes: notes,
        createdAt: new Date(),
        status: "submitted" as const,
      }

      const pdfBlob = await generateQuotePDF(workOrder)

      // Create download link
      const url = URL.createObjectURL(pdfBlob)
      const a = document.createElement("a")
      a.href = url
      a.download = `Wolf-Valley-Quote-${workOrder.id}.html`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("PDF generation error:", error)
      alert("There was an error generating the PDF. Please try again.")
    } finally {
      setIsGeneratingPDF(false)
    }
  }

  const handleNewQuote = () => {
    dispatch({ type: "RESET_QUOTE" })
    setIsSubmitted(false)
    setNotes("")
  }

  const handleBack = () => {
    dispatch({ type: "SET_STEP", payload: 5 })
  }

  if (isSubmitted) {
    return (
      <div className="space-y-6">
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-6 text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-green-800 mb-2">Work Order Submitted!</h2>
            <p className="text-green-700 mb-4">Your work order #{state.workOrderId} has been submitted successfully.</p>
            <p className="text-sm text-green-600">
              You will receive a confirmation email shortly, and our sales team will contact you within 24 hours.
            </p>
          </CardContent>
        </Card>

        <div className="flex justify-center space-x-4">
          <Button onClick={handleGeneratePDF} disabled={isGeneratingPDF}>
            <Download className="w-4 h-4 mr-2" />
            {isGeneratingPDF ? "Generating..." : "Download Quote"}
          </Button>
          <Button variant="outline" onClick={handleNewQuote}>
            Create New Quote
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Work Order Summary</h2>
        <p className="text-gray-600">Review and submit your complete work order</p>
      </div>

      {/* Customer & Sales Rep Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Customer Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <strong>Name:</strong> {state.customer.firstName} {state.customer.lastName}
            </p>
            <p>
              <strong>Phone:</strong> {state.customer.phone}
            </p>
            <p>
              <strong>Email:</strong> {state.customer.email}
            </p>
            {state.customer.company && (
              <p>
                <strong>Company:</strong> {state.customer.company}
              </p>
            )}
            {state.customer.address && (
              <p>
                <strong>Address:</strong> {state.customer.address}, {state.customer.city}, {state.customer.state}{" "}
                {state.customer.zip}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Sales Representative</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <strong>Name:</strong> {state.salesRep.name}
            </p>
            <p>
              <strong>Phone:</strong> {state.salesRep.phone}
            </p>
            <p>
              <strong>Email:</strong> {state.salesRep.email}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Building Details */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Building Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p>
                <strong>Product:</strong> {state.product?.name}
              </p>
              <p>
                <strong>Type:</strong> {state.selectedProductType.replace("-", " ").toUpperCase()}
              </p>
              <p>
                <strong>Dimensions:</strong> {state.dimensions.width}' × {state.dimensions.length}' ×{" "}
                {state.dimensions.wallHeight}'
              </p>
              <p>
                <strong>Square Footage:</strong> {(state.dimensions.width || 0) * (state.dimensions.length || 0)} sq ft
              </p>
            </div>
            {state.delivery && (
              <div>
                <p>
                  <strong>Delivery:</strong> {state.delivery.name}
                </p>
                <p>
                  <strong>Delivery Cost:</strong> ${state.pricing.deliveryPrice?.toLocaleString()}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Selected Options (exclude color-only options from display) */}
      {displayOptions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Selected Options</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {displayOptions.map((option) => (
                <div key={option.id} className="flex justify-between text-sm">
                  <span>{option.name}</span>
                  <span>{option.price === 0 ? "Included" : `$${option.price.toLocaleString()}`}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pricing Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Pricing Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Base Price:</span>
              <span>${(state.product?.basePrice || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Options & Upgrades:</span>
              <span>${displayOptions.reduce((sum, opt) => sum + opt.price, 0).toLocaleString()}</span>
            </div>
            {state.delivery && (
              <div className="flex justify-between">
                <span>Delivery:</span>
                <span>${(state.pricing.deliveryPrice || 0).toLocaleString()}</span>
              </div>
            )}
            {(state.pricing.onsiteFee || 0) > 0 && (
              <div className="flex justify-between">
                <span>Onsite Fee ({state.pricing.onsiteFeePercent}% - Non-Taxable):</span>
                <span>${(state.pricing.onsiteFee || 0).toLocaleString()}</span>
              </div>
            )}
            <hr />
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>${(state.pricing.subtotal || 0).toLocaleString()}</span>
            </div>
            {(state.pricing.discount || 0) > 0 && (
              <div className="flex justify-between text-red-600">
                <span>Discount ({state.pricing.discount}%):</span>
                <span>-${(state.pricing.discountAmount || 0).toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Tax ({state.pricing.taxRate}% on taxable items):</span>
              <span>${(state.pricing.taxAmount || 0).toLocaleString()}</span>
            </div>
            <hr className="border-2" />
            <div className="flex justify-between text-xl font-bold">
              <span>TOTAL:</span>
              <span className="text-green-600">${(state.pricing.total || 0).toLocaleString()}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* RTO Details */}
      {state.rto.enabled && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Rent-to-Own Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p>
                  <strong>Down Payment:</strong> ${(state.rto.downPayment || 0).toLocaleString()}
                </p>
                <p>
                  <strong>Monthly Payment:</strong> ${(state.rto.monthlyPayment || 0).toLocaleString()}
                </p>
              </div>
              <div>
                <p>
                  <strong>Term:</strong> {state.rto.term} months
                </p>
                <p>
                  <strong>Interest Rate:</strong> {state.rto.interestRate}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notes */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Additional Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Add any special requests, site conditions, or additional information..."
            value={notes}
            onChange={(e) => handleNotesChange(e.target.value)}
            rows={4}
          />
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={handleBack}>
          Back: Edit Pricing
        </Button>
        <Button onClick={handleSubmitWorkOrder} disabled={state.isSubmitting} className="bg-blue-600 hover:bg-blue-700">
          {state.isSubmitting ? "Submitting..." : "Submit Work Order"}
        </Button>
      </div>
    </div>
  )
}
