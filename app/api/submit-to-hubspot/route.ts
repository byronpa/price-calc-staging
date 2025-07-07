import { type NextRequest, NextResponse } from "next/server"

const HUBSPOT_API_KEY = process.env.HUBSPOT_API_KEY // Replace with your actual API key
const HUBSPOT_API_BASE = "https://api.hubapi.com"

// Cache for HubSpot owner lookup
let ownerCache: { [email: string]: string } = {}
let ownerCacheExpiry = 0

async function getHubSpotOwnerIdByEmail(email: string): Promise<string | null> {
  // Check cache first (cache for 1 hour)
  const now = Date.now()
  if (ownerCacheExpiry > now && ownerCache[email]) {
    console.log(`Found cached owner ID for ${email}: ${ownerCache[email]}`)
    return ownerCache[email]
  }

  try {
    console.log(`Fetching HubSpot owners to find ID for email: ${email}`)
    const response = await fetch(`${HUBSPOT_API_BASE}/crm/v3/owners`, {
      headers: {
        Authorization: `Bearer ${HUBSPOT_API_KEY}`,
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      console.error("Failed to fetch HubSpot owners:", response.statusText)
      return null
    }

    const data = await response.json()
    console.log(`Fetched ${data.results?.length || 0} owners from HubSpot`)

    // Clear and rebuild cache
    ownerCache = {}
    ownerCacheExpiry = now + 60 * 60 * 1000 // 1 hour from now

    // Build cache from all owners
    for (const owner of data.results) {
      if (owner.email) {
        ownerCache[owner.email.toLowerCase()] = owner.id
        console.log(`Cached owner: ${owner.email} -> ${owner.id}`)
      }
    }

    const foundOwnerId = ownerCache[email.toLowerCase()]
    console.log(`Owner lookup result for ${email}: ${foundOwnerId || "Not found"}`)
    return foundOwnerId || null
  } catch (error) {
    console.error("Error fetching HubSpot owners:", error)
    return null
  }
}

function mapProductTypeToHubSpot(productType: string): string {
  const mapping: { [key: string]: string } = {
    "tiny-homes": "Tiny Home",
    "cabin-shells": "Cabin Shell",
    partials: "Partial",
    sheds: "Shed",
    "animal-shelters": "Livestock Shed",
  }
  return mapping[productType] || productType
}

function mapStateToFullName(stateCode: string): string {
  const stateMapping: { [key: string]: string } = {
    AL: "Alabama",
    AK: "Alaska",
    AZ: "Arizona",
    AR: "Arkansas",
    CA: "California",
    CO: "Colorado",
    CT: "Connecticut",
    DE: "Delaware",
    FL: "Florida",
    GA: "Georgia",
    HI: "Hawaii",
    ID: "Idaho",
    IL: "Illinois",
    IN: "Indiana",
    IA: "Iowa",
    KS: "Kansas",
    KY: "Kentucky",
    LA: "Louisiana",
    ME: "Maine",
    MD: "Maryland",
    MA: "Massachusetts",
    MI: "Michigan",
    MN: "Minnesota",
    MS: "Mississippi",
    MO: "Missouri",
    MT: "Montana",
    NE: "Nebraska",
    NV: "Nevada",
    NH: "New Hampshire",
    NJ: "New Jersey",
    NM: "New Mexico",
    NY: "New York",
    NC: "North Carolina",
    ND: "North Dakota",
    OH: "Ohio",
    OK: "Oklahoma",
    OR: "Oregon",
    PA: "Pennsylvania",
    RI: "Rhode Island",
    SC: "South Carolina",
    SD: "South Dakota",
    TN: "Tennessee",
    TX: "Texas",
    UT: "Utah",
    VT: "Vermont",
    VA: "Virginia",
    WA: "Washington",
    WV: "West Virginia",
    WI: "Wisconsin",
    WY: "Wyoming",
  }
  return stateMapping[stateCode] || stateCode
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { customer, salesRep, selectedProductType } = body

    console.log(`Processing HubSpot submission for customer: ${customer.firstName} ${customer.lastName}`)
    console.log(`Sales rep email: ${salesRep.email}`)

    // Get HubSpot owner ID from sales rep email
    const hubspotOwnerId = await getHubSpotOwnerIdByEmail(salesRep.email)

    if (!hubspotOwnerId) {
      console.warn(`Could not find HubSpot owner ID for email: ${salesRep.email}`)
      console.warn("Contact will be created without an owner assigned")
    } else {
      console.log(`Found HubSpot owner ID: ${hubspotOwnerId} for email: ${salesRep.email}`)
    }

    // Prepare HubSpot contact data
    const contactProperties: any = {
      firstname: customer.firstName,
      lastname: customer.lastName,
      email: customer.email,
      phone: customer.phone,
      product_interest: mapProductTypeToHubSpot(selectedProductType),
      address: customer.address,
      city: customer.city,
      state_dropdown: mapStateToFullName(customer.state),
      zip: customer.zip,
    }

    // Add optional fields
    if (customer.company) {
      contactProperties.company = customer.company
    }

    // Set the owner ID if found
    if (hubspotOwnerId) {
      contactProperties.hubspot_owner_id = hubspotOwnerId
    }

    const contactData = {
      properties: contactProperties,
    }

    console.log("Sending contact data to HubSpot:", JSON.stringify(contactData, null, 2))

    // Submit to HubSpot
    const hubspotResponse = await fetch(`${HUBSPOT_API_BASE}/crm/v3/objects/contacts`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${HUBSPOT_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(contactData),
    })

    if (!hubspotResponse.ok) {
      const errorText = await hubspotResponse.text()
      console.error("HubSpot API Error:", errorText)
      return NextResponse.json(
        { error: "Failed to submit to HubSpot", details: errorText },
        { status: hubspotResponse.status },
      )
    }

    const hubspotResult = await hubspotResponse.json()
    console.log("HubSpot contact created successfully:", hubspotResult.id)

    return NextResponse.json({
      success: true,
      hubspotContactId: hubspotResult.id,
      ownerAssigned: !!hubspotOwnerId,
      ownerEmail: salesRep.email,
      ownerId: hubspotOwnerId,
      message: hubspotOwnerId
        ? "Successfully submitted to HubSpot with owner assigned"
        : "Successfully submitted to HubSpot (no owner found for sales rep email)",
    })
  } catch (error) {
    console.error("Error submitting to HubSpot:", error)
    return NextResponse.json(
      { error: "Internal server error", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}
