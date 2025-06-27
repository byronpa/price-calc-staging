export interface HubSpotContact {
  firstName: string
  lastName: string
  email: string
  phone: string
  company?: string
  address?: string
  city?: string
  state?: string
  zip?: string
  productInterest?: string
  quoteTotal?: number
  salesRep?: string
  notes?: string
}

export async function submitToHubSpot(contactData: HubSpotContact, quoteData: any) {
  // This would integrate with HubSpot's API
  // For now, we'll simulate the submission

  const hubspotData = {
    properties: {
      firstname: contactData.firstName,
      lastname: contactData.lastName,
      email: contactData.email,
      phone: contactData.phone,
      company: contactData.company || "",
      address: contactData.address || "",
      city: contactData.city || "",
      state: contactData.state || "",
      zip: contactData.zip || "",
      product_interest: contactData.productInterest || "",
      quote_total: contactData.quoteTotal || 0,
      sales_rep: contactData.salesRep || "",
      notes: contactData.notes || "",
      // Custom properties for Wolf Valley
      building_type: quoteData.product?.productType || "",
      building_model: quoteData.product?.name || "",
      building_dimensions: `${quoteData.dimensions?.width}x${quoteData.dimensions?.length}`,
      quote_id: quoteData.id || "",
    },
  }

  try {
    // In production, this would be:
    // const response = await fetch('https://api.hubapi.com/crm/v3/objects/contacts', {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${process.env.HUBSPOT_API_KEY}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify(hubspotData)
    // })

    // For demo purposes, we'll log the data
    console.log("Submitting to HubSpot:", hubspotData)

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    return { success: true, contactId: "demo-contact-id" }
  } catch (error) {
    console.error("HubSpot submission error:", error)
    return { success: false, error: "Failed to submit to HubSpot" }
  }
}
