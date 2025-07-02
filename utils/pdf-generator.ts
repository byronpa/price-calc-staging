import jsPDF from "jspdf"
import type { Quote } from "@/types/quote"

export function generateQuotePDF(quote: Quote) {
  const doc = new jsPDF()

  // Set up colors
  const primaryColor: [number, number, number] = [139, 69, 19] // Brown/red color for Wolf Valley
  const secondaryColor: [number, number, number] = [70, 70, 70] // Dark gray
  const lightGray: [number, number, number] = [240, 240, 240]

  // Header
  doc.setFillColor(...primaryColor)
  doc.rect(0, 0, 210, 30, "F")

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(24)
  doc.setFont("helvetica", "bold")
  doc.text("WOLF VALLEY BUILDINGS", 20, 20)

  doc.setFontSize(12)
  doc.setFont("helvetica", "normal")
  doc.text("Custom Building Quote", 20, 26)

  // Quote info
  doc.setTextColor(...secondaryColor)
  doc.setFontSize(10)
  doc.text(`Quote #: ${quote.id}`, 150, 20)
  doc.text(`Date: ${quote.createdAt.toLocaleDateString()}`, 150, 26)

  let yPos = 45

  // Customer Information
  doc.setFontSize(14)
  doc.setFont("helvetica", "bold")
  doc.setTextColor(...primaryColor)
  doc.text("CUSTOMER INFORMATION", 20, yPos)

  yPos += 8
  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.setTextColor(...secondaryColor)

  doc.text(`Name: ${quote.customer.firstName} ${quote.customer.lastName}`, 20, yPos)
  if (quote.customer.company) {
    yPos += 5
    doc.text(`Company: ${quote.customer.company}`, 20, yPos)
  }
  yPos += 5
  doc.text(`Phone: ${quote.customer.phone}`, 20, yPos)
  yPos += 5
  doc.text(`Email: ${quote.customer.email}`, 20, yPos)
  yPos += 5
  doc.text(`Address: ${quote.customer.address}`, 20, yPos)
  yPos += 5
  doc.text(`${quote.customer.city}, ${quote.customer.state} ${quote.customer.zip}`, 20, yPos)

  // Sales Rep Information
  yPos += 15
  doc.setFontSize(14)
  doc.setFont("helvetica", "bold")
  doc.setTextColor(...primaryColor)
  doc.text("SALES REPRESENTATIVE", 20, yPos)

  yPos += 8
  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.setTextColor(...secondaryColor)

  doc.text(`Name: ${quote.salesRep.name}`, 20, yPos)
  yPos += 5
  doc.text(`Phone: ${quote.salesRep.phone}`, 20, yPos)
  yPos += 5
  doc.text(`Email: ${quote.salesRep.email}`, 20, yPos)

  // Product Details
  yPos += 15
  doc.setFontSize(14)
  doc.setFont("helvetica", "bold")
  doc.setTextColor(...primaryColor)
  doc.text("PRODUCT DETAILS", 20, yPos)

  yPos += 8
  doc.setFontSize(12)
  doc.setFont("helvetica", "bold")
  doc.setTextColor(...secondaryColor)
  doc.text(quote.product.name, 20, yPos)

  yPos += 6
  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.text(quote.product.description, 20, yPos)

  yPos += 8
  doc.text(
    `Dimensions: ${quote.dimensions.width}' × ${quote.dimensions.length}' × ${quote.dimensions.wallHeight}'`,
    20,
    yPos,
  )
  yPos += 5
  doc.text(`Square Footage: ${quote.product.squareFootage} sq ft`, 20, yPos)

  if (quote.product.bedrooms > 0) {
    yPos += 5
    doc.text(`Bedrooms: ${quote.product.bedrooms}`, 20, yPos)
  }

  if (quote.product.bathrooms > 0) {
    yPos += 5
    doc.text(`Bathrooms: ${quote.product.bathrooms}`, 20, yPos)
  }

  // Options
  if (quote.options && quote.options.length > 0) {
    yPos += 15
    doc.setFontSize(14)
    doc.setFont("helvetica", "bold")
    doc.setTextColor(...primaryColor)
    doc.text("SELECTED OPTIONS", 20, yPos)

    yPos += 8
    doc.setFontSize(10)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(...secondaryColor)

    quote.options.forEach((option) => {
      if (yPos > 270) {
        doc.addPage()
        yPos = 20
      }
      doc.text(`• ${option.name}`, 25, yPos)
      doc.text(`$${option.price.toLocaleString()}`, 160, yPos)
      yPos += 5
    })
  }

  // Pricing
  yPos += 15
  if (yPos > 250) {
    doc.addPage()
    yPos = 20
  }

  doc.setFontSize(14)
  doc.setFont("helvetica", "bold")
  doc.setTextColor(...primaryColor)
  doc.text("PRICING BREAKDOWN", 20, yPos)

  yPos += 10
  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.setTextColor(...secondaryColor)

  // Draw pricing table
  const tableY = yPos
  doc.setFillColor(...lightGray)
  doc.rect(20, tableY - 2, 170, 6, "F")

  doc.text("Item", 25, tableY + 2)
  doc.text("Amount", 160, tableY + 2)

  yPos += 8
  doc.text("Base Price:", 25, yPos)
  doc.text(`$${quote.product.basePrice.toLocaleString()}`, 160, yPos)

  if (quote.options && quote.options.length > 0) {
    yPos += 5
    const optionsTotal = quote.options.reduce((sum, opt) => sum + opt.price, 0)
    doc.text("Options & Upgrades:", 25, yPos)
    doc.text(`$${optionsTotal.toLocaleString()}`, 160, yPos)
  }

  if (quote.pricing.deliveryPrice > 0) {
    yPos += 5
    doc.text("Delivery:", 25, yPos)
    doc.text(`$${quote.pricing.deliveryPrice.toLocaleString()}`, 160, yPos)
  }

  if (quote.pricing.taxAmount > 0) {
    yPos += 5
    doc.text(`Tax (${(quote.pricing.taxRate * 100).toFixed(1)}%):`, 25, yPos)
    doc.text(`$${quote.pricing.taxAmount.toLocaleString()}`, 160, yPos)
  }

  // Total
  yPos += 8
  doc.setFillColor(...primaryColor)
  doc.rect(20, yPos - 2, 170, 8, "F")

  doc.setTextColor(255, 255, 255)
  doc.setFont("helvetica", "bold")
  doc.text("TOTAL:", 25, yPos + 2)
  doc.text(`$${quote.pricing.total.toLocaleString()}`, 160, yPos + 2)

  // WVB Financing - Fixed spacing and layout
  yPos += 20
  if (yPos > 220) {
    // Check for page break earlier to ensure financing section fits
    doc.addPage()
    yPos = 20
  }

  doc.setTextColor(...primaryColor)
  doc.setFontSize(14)
  doc.setFont("helvetica", "bold")
  doc.text("WOLF VALLEY BUILDINGS FINANCING", 20, yPos)

  yPos += 10
  doc.setTextColor(...secondaryColor)
  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.text("20% Promotional Discount Applied!", 20, yPos)

  const discountedPrice = quote.pricing.total * 0.8
  const savings = quote.pricing.total - discountedPrice

  yPos += 6
  doc.text(`You save $${savings.toLocaleString()} with our current promotion.`, 20, yPos)
  yPos += 6
  doc.text(`Discounted price: $${discountedPrice.toLocaleString()}`, 20, yPos)

  yPos += 10
  doc.text("No credit check required. Flexible payment plan with 90 Days Same as Cash.", 20, yPos)

  yPos += 10
  const financing24Mo = Math.round(discountedPrice / 17)
  const financing36Mo = Math.round(discountedPrice / 21.6)
  const financing48Mo = Math.round(discountedPrice / 24)
  const financing60Mo = Math.round(discountedPrice / 26.99)

  // Ensure proper spacing for financing options
  doc.text(`24 Months: $${financing24Mo.toLocaleString()}/month + tax`, 20, yPos)
  yPos += 6
  doc.text(`36 Months: $${financing36Mo.toLocaleString()}/month + tax`, 20, yPos)
  yPos += 6
  doc.text(`48 Months: $${financing48Mo.toLocaleString()}/month + tax`, 20, yPos)
  yPos += 6
  doc.text(`60 Months: $${financing60Mo.toLocaleString()}/month + tax`, 20, yPos)

  // Notes
  if (quote.notes) {
    yPos += 20
    if (yPos > 240) {
      // Check for page break with more margin
      doc.addPage()
      yPos = 20
    }

    doc.setTextColor(...primaryColor)
    doc.setFontSize(14)
    doc.setFont("helvetica", "bold")
    doc.text("ADDITIONAL NOTES", 20, yPos)

    yPos += 10
    doc.setTextColor(...secondaryColor)
    doc.setFontSize(10)
    doc.setFont("helvetica", "normal")

    const splitNotes = doc.splitTextToSize(quote.notes, 170)
    doc.text(splitNotes, 20, yPos)
  }

  // Footer
  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setTextColor(...secondaryColor)
    doc.setFontSize(8)
    doc.text("Wolf Valley Buildings - Custom Building Solutions", 20, 285)
    doc.text(`Page ${i} of ${pageCount}`, 180, 285)
    doc.text(`Quote valid for 30 days from ${quote.createdAt.toLocaleDateString()}`, 20, 290)
  }

  // Save the PDF
  doc.save(`Wolf-Valley-Quote-${quote.id}.pdf`)
}
