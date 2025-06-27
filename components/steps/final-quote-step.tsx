"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { useQuote } from "@/context/quote-context"
import { Printer, Download, RotateCcw } from "lucide-react"

export function FinalQuoteStep() {
  const { state, dispatch } = useQuote()
  const [notes, setNotes] = useState(state.notes)

  const selectedOptions = state.options.filter((opt) => opt.selected)

  const handlePrint = () => {
    window.print()
  }

  const handleDownload = () => {
    // Generate a simple text version of the quote
    const quoteText = generateQuoteText()
    const blob = new Blob([quoteText], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `Wolf-Valley-Quote-${Date.now()}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const generateQuoteText = () => {
    return `
WOLF VALLEY BUILDINGS - QUOTE
Generated: ${new Date().toLocaleDateString()}

CUSTOMER INFORMATION:
Name: ${state.customer.firstName} ${state.customer.lastName}
Phone: ${state.customer.phone}
Email: ${state.customer.email}
${state.customer.address ? `Address: ${state.customer.address}, ${state.customer.city}, ${state.customer.state} ${state.customer.zip}` : ""}

SALES REPRESENTATIVE:
Name: ${state.salesRep.name}
Phone: ${state.salesRep.phone}
Email: ${state.salesRep.email}

BUILDING DETAILS:
Product: ${state.product?.name}
Type: ${state.selectedProductType.replace("-", " ").toUpperCase()}
Dimensions: ${state.dimensions.width}' × ${state.dimensions.length}' × ${state.dimensions.wallHeight}'
Square Footage: ${(state.dimensions.width || 0) * (state.dimensions.length || 0)} sq ft

SELECTED OPTIONS:
${selectedOptions.map((opt) => `- ${opt.name}: ${opt.price === 0 ? "Included" : `$${opt.price.toLocaleString()}`}`).join("\n")}

PRICING BREAKDOWN:
Base Price: $${state.product?.basePrice.toLocaleString()}
Options & Upgrades: $${selectedOptions.reduce((sum, opt) => sum + opt.price, 0).toLocaleString()}
${state.delivery ? `Delivery (${state.delivery.name}): $${state.pricing.deliveryPrice?.toLocaleString()}` : ""}
Subtotal: $${state.pricing.subtotal?.toLocaleString()}
${state.pricing.discount ? `Discount (${state.pricing.discount}%): -$${state.pricing.discountAmount?.toLocaleString()}` : ""}
Tax (${state.pricing.taxRate}%): $${state.pricing.taxAmount?.toLocaleString()}
TOTAL: $${state.pricing.total?.toLocaleString()}

${
  state.rto.enabled
    ? `
RENT-TO-OWN DETAILS:
Down Payment: $${state.rto.downPayment?.toLocaleString()}
Monthly Payment: $${state.rto.monthlyPayment?.toLocaleString()}
Term: ${state.rto.term} months
Interest Rate: ${state.rto.interestRate}%
Total of Payments: $${state.rto.totalOfPayments?.toLocaleString()}
`
    : ""
}

${notes ? `NOTES:\n${notes}` : ""}

This quote is valid for 30 days. Prices subject to change based on material costs.
Contact us to place your order or for any questions.

Wolf Valley Buildings
Phone: +1 (682) 233-3085
Email: connect@wolfvalleybuildings.com
    `.trim()
  }

  const handleNewQuote = () => {
    dispatch({ type: "RESET_QUOTE" })
    setNotes("")
  }

  const handleBack = () => {
    dispatch({ type: "SET_STEP", payload: 5 }) // Changed from 5 to 5
  }

  const handleNotesChange = (value: string) => {
    setNotes(value)
    dispatch({ type: "SET_NOTES", payload: value })
  }

  return (
    <div className="space-y-6 print:space-y-4">
      <div className="text-center print:text-left">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Final Quote</h2>
        <p className="text-gray-600">Quote Date: {new Date().toLocaleDateString()}</p>
      </div>

      {/* Customer & Sales Rep Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:gap-4">
        <Card className="print:shadow-none">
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

        <Card className="print:shadow-none">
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
      <Card className="print:shadow-none">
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

      {/* Selected Options */}
      {selectedOptions.length > 0 && (
        <Card className="print:shadow-none">
          <CardHeader>
            <CardTitle className="text-lg">Selected Options</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {selectedOptions.map((option) => (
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
      <Card className="print:shadow-none">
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
              <span>${selectedOptions.reduce((sum, opt) => sum + opt.price, 0).toLocaleString()}</span>
            </div>
            {state.delivery && (
              <div className="flex justify-between">
                <span>Delivery:</span>
                <span>${(state.pricing.deliveryPrice || 0).toLocaleString()}</span>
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
              <span>Tax ({state.pricing.taxRate}%):</span>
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
        <Card className="print:shadow-none">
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
                <p>
                  <strong>Total of Payments:</strong> ${(state.rto.totalOfPayments || 0).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notes */}
      <Card className="print:shadow-none print:hidden">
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

      {notes && (
        <Card className="print:shadow-none hidden print:block">
          <CardHeader>
            <CardTitle className="text-lg">Additional Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap">{notes}</p>
          </CardContent>
        </Card>
      )}

      {/* Terms & Conditions */}
      <Card className="print:shadow-none">
        <CardHeader>
          <CardTitle className="text-lg">Terms & Conditions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-gray-600 space-y-2">
            <p>• This quote is valid for 30 days from the date above.</p>
            <p>• Prices are subject to change based on material costs and availability.</p>
            <p>• Delivery charges may vary based on location and site conditions.</p>
            <p>• All work performed according to Wolf Valley Buildings standard specifications.</p>
            <p>• A 50% deposit is required to begin production.</p>
            <p>• Lead times vary by product type and current production schedule.</p>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between print:hidden">
        <Button variant="outline" onClick={handleBack}>
          Back: Edit Pricing
        </Button>
        <div className="space-x-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-2" />
            Print Quote
          </Button>
          <Button variant="outline" onClick={handleDownload}>
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
          <Button onClick={handleNewQuote}>
            <RotateCcw className="w-4 h-4 mr-2" />
            New Quote
          </Button>
        </div>
      </div>
    </div>
  )
}
