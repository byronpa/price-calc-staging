import type { WorkOrder } from "@/types/quote"

export async function generateQuotePDF(workOrder: WorkOrder): Promise<Blob> {
  // This would use a library like jsPDF or Puppeteer
  // For now, we'll create a simple HTML-based PDF

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Wolf Valley Buildings - Quote</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        .header { text-align: center; margin-bottom: 30px; }
        .logo { color: #1e40af; font-size: 24px; font-weight: bold; }
        .section { margin-bottom: 20px; }
        .section h3 { color: #1e40af; border-bottom: 2px solid #1e40af; padding-bottom: 5px; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .pricing-table { width: 100%; border-collapse: collapse; }
        .pricing-table th, .pricing-table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        .pricing-table th { background-color: #f2f2f2; }
        .total-row { font-weight: bold; background-color: #e6f3ff; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">Wolf Valley Buildings</div>
        <p>Custom Structures Built to Last</p>
        <p>Quote Date: ${new Date().toLocaleDateString()}</p>
      </div>
      
      <div class="grid">
        <div class="section">
          <h3>Customer Information</h3>
          <p><strong>Name:</strong> ${workOrder.customer.firstName} ${workOrder.customer.lastName}</p>
          <p><strong>Phone:</strong> ${workOrder.customer.phone}</p>
          <p><strong>Email:</strong> ${workOrder.customer.email}</p>
          ${workOrder.customer.address ? `<p><strong>Address:</strong> ${workOrder.customer.address}</p>` : ""}
          ${workOrder.customer.city ? `<p><strong>City:</strong> ${workOrder.customer.city}, ${workOrder.customer.state} ${workOrder.customer.zip}</p>` : ""}
        </div>
        
        <div class="section">
          <h3>Sales Representative</h3>
          <p><strong>Name:</strong> ${workOrder.salesRep.name}</p>
          <p><strong>Phone:</strong> ${workOrder.salesRep.phone}</p>
          <p><strong>Email:</strong> ${workOrder.salesRep.email}</p>
        </div>
      </div>
      
      <div class="section">
        <h3>Building Details</h3>
        <p><strong>Product:</strong> ${workOrder.product.name}</p>
        <p><strong>Type:</strong> ${workOrder.product.productType.replace("-", " ").toUpperCase()}</p>
        <p><strong>Dimensions:</strong> ${workOrder.dimensions.width}' × ${workOrder.dimensions.length}' × ${workOrder.dimensions.wallHeight}'</p>
        <p><strong>Square Footage:</strong> ${workOrder.dimensions.width * workOrder.dimensions.length} sq ft</p>
      </div>
      
      <div class="section">
        <h3>Pricing Breakdown</h3>
        <table class="pricing-table">
          <tr><th>Item</th><th>Price</th></tr>
          <tr><td>Base Price - ${workOrder.product.name}</td><td>$${workOrder.product.basePrice.toLocaleString()}</td></tr>
          ${workOrder.options
            .filter((opt) => opt.selected)
            .map((option) => `<tr><td>${option.name}</td><td>$${option.price.toLocaleString()}</td></tr>`)
            .join("")}
          ${workOrder.delivery ? `<tr><td>Delivery - ${workOrder.delivery.name}</td><td>$${workOrder.pricing.deliveryPrice.toLocaleString()}</td></tr>` : ""}
          <tr><td><strong>Subtotal</strong></td><td><strong>$${workOrder.pricing.subtotal.toLocaleString()}</strong></td></tr>
          ${workOrder.pricing.discount > 0 ? `<tr><td>Discount (${workOrder.pricing.discount}%)</td><td>-$${workOrder.pricing.discountAmount.toLocaleString()}</td></tr>` : ""}
          <tr><td>Tax (${workOrder.pricing.taxRate}%)</td><td>$${workOrder.pricing.taxAmount.toLocaleString()}</td></tr>
          <tr class="total-row"><td><strong>TOTAL</strong></td><td><strong>$${workOrder.pricing.total.toLocaleString()}</strong></td></tr>
        </table>
      </div>
      
      ${
        workOrder.rto.enabled
          ? `
      <div class="section">
        <h3>Rent-to-Own Details</h3>
        <p><strong>Down Payment:</strong> $${workOrder.rto.downPayment.toLocaleString()}</p>
        <p><strong>Monthly Payment:</strong> $${workOrder.rto.monthlyPayment.toLocaleString()}</p>
        <p><strong>Term:</strong> ${workOrder.rto.term} months</p>
        <p><strong>Interest Rate:</strong> ${workOrder.rto.interestRate}%</p>
        <p><strong>Total of Payments:</strong> $${workOrder.rto.totalOfPayments.toLocaleString()}</p>
      </div>
      `
          : ""
      }
      
      <div class="section">
        <h3>Terms & Conditions</h3>
        <p><small>
          This quote is valid for 30 days. Prices subject to change based on material costs.
          Delivery charges may vary based on location and site conditions.
          All work performed according to Wolf Valley Buildings standard specifications.
        </small></p>
      </div>
    </body>
    </html>
  `

  // Convert HTML to PDF (in production, you'd use a proper PDF library)
  const blob = new Blob([htmlContent], { type: "text/html" })
  return blob
}

export async function emailQuote(workOrder: WorkOrder, pdfBlob: Blob) {
  // This would integrate with an email service
  console.log("Emailing quote to:", workOrder.customer.email)
  console.log("CC:", workOrder.salesRep.email)

  // In production, you'd use a service like SendGrid, Mailgun, etc.
  return { success: true, message: "Quote emailed successfully" }
}
