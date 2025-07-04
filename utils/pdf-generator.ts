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

  // Fix text wrapping for product description
  const maxWidth = 170 // Maximum width for text (page width - margins)
  const splitDescription = doc.splitTextToSize(quote.product.description, maxWidth)
  doc.text(splitDescription, 20, yPos)

  // Calculate how many lines the description takes and adjust yPos accordingly
  const descriptionLines = Array.isArray(splitDescription) ? splitDescription.length : 1
  yPos += descriptionLines * 5 // 5 points per line

  yPos += 3 // Add some extra spacing after description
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
    yPos += 12

    doc.setFontSize(14)
    doc.setFont("helvetica", "bold")
    doc.setTextColor(...primaryColor)
    doc.text("SELECTED OPTIONS", 20, yPos)

    yPos += 8
    doc.setFontSize(10)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(...secondaryColor)

    // Table headers
    doc.setFont("helvetica", "bold")
    doc.text("Item", 25, yPos)
    doc.text("Qty", 120, yPos)
    doc.text("Unit Price", 140, yPos)
    doc.text("Total", 170, yPos)
    yPos += 5

    // Draw line under headers
    doc.setLineWidth(0.3)
    doc.line(20, yPos, 190, yPos)
    yPos += 5

    doc.setFont("helvetica", "normal")

    quote.options.forEach((option) => {
      // Check if we need a new page - be more conservative with space
      if (yPos > 275) {
        doc.addPage()
        yPos = 20
      }

      const quantity = (option as any).quantity || 1
      const unitPrice = quantity > 1 ? option.price / quantity : option.price

      // Handle long option names with text wrapping
      const splitOptionName = doc.splitTextToSize(option.name, 90)
      doc.text(splitOptionName, 25, yPos)

      // Quantity
      doc.text(quantity.toString(), 120, yPos)

      // Unit Price
      doc.text(`$${unitPrice.toLocaleString()}`, 140, yPos)

      // Total Price
      doc.text(`$${option.price.toLocaleString()}`, 170, yPos)

      // Adjust yPos based on how many lines the option name takes
      const optionLines = Array.isArray(splitOptionName) ? splitOptionName.length : 1
      yPos += Math.max(optionLines * 5, 5) // Minimum 5 points spacing
    })
  }

  // Calculate space needed for pricing section
  const pricingSectionHeight =
    60 +
    (quote.options?.length ? 5 : 0) +
    (quote.pricing.deliveryPrice > 0 ? 5 : 0) +
    (quote.pricing.taxAmount > 0 ? 5 : 0)

  // Only add new page if pricing section won't fit
  if (yPos + pricingSectionHeight > 280) {
    doc.addPage()
    yPos = 20
  } else {
    yPos += 12 // Just add normal spacing
  }

  // Pricing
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

  // Calculate space needed for financing section
  const financingSectionHeight = 80

  // WVB Financing - Better space management
  if (yPos + financingSectionHeight > 280) {
    doc.addPage()
    yPos = 20
  } else {
    yPos += 15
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

  yPos += 8
  // Wrap long financing text
  const financingText = "No credit check required. Flexible payment plan with 90 Days Same as Cash."
  const splitFinancingText = doc.splitTextToSize(financingText, maxWidth)
  doc.text(splitFinancingText, 20, yPos)

  // Adjust yPos based on wrapped text
  const financingTextLines = Array.isArray(splitFinancingText) ? splitFinancingText.length : 1
  yPos += financingTextLines * 5 + 3

  const financing24Mo = Math.round(discountedPrice / 17)
  const financing36Mo = Math.round(discountedPrice / 21.6)
  const financing48Mo = Math.round(discountedPrice / 24)
  const financing60Mo = Math.round(discountedPrice / 26.99)

  // Ensure proper spacing for financing options
  doc.text(`24 Months: $${financing24Mo.toLocaleString()}/month + tax`, 20, yPos)
  yPos += 5
  doc.text(`36 Months: $${financing36Mo.toLocaleString()}/month + tax`, 20, yPos)
  yPos += 5
  doc.text(`48 Months: $${financing48Mo.toLocaleString()}/month + tax`, 20, yPos)
  yPos += 5
  doc.text(`60 Months: $${financing60Mo.toLocaleString()}/month + tax`, 20, yPos)

  // Notes
  if (quote.notes) {
    // Calculate space needed for notes
    const splitNotes = doc.splitTextToSize(quote.notes, maxWidth)
    const notesLines = Array.isArray(splitNotes) ? splitNotes.length : 1
    const notesHeight = 20 + notesLines * 5

    if (yPos + notesHeight > 270) {
      doc.addPage()
      yPos = 20
    } else {
      yPos += 15
    }

    doc.setTextColor(...primaryColor)
    doc.setFontSize(14)
    doc.setFont("helvetica", "bold")
    doc.text("ADDITIONAL NOTES", 20, yPos)

    yPos += 10
    doc.setTextColor(...secondaryColor)
    doc.setFontSize(10)
    doc.setFont("helvetica", "normal")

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
