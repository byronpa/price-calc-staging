import { type NextRequest, NextResponse } from "next/server"

const HUBSPOT_API_KEY = process.env.HUBSPOT_API_KEY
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
    "animal-shelters": "Animal Shelter",
  }
  return mapping[productType] || productType
}

function getPipelineId(productType: string): string {
  console.log(`Getting pipeline ID for product type: "${productType}"`)

  const pipelineMapping: { [key: string]: string } = {
    "tiny-homes": "660274240",
    "cabin-shells": "667667756",
    partials: "667667756",
    sheds: "default",
    "animal-shelters": "default",
  }

  const result = pipelineMapping[productType] || "default"
  console.log(`Pipeline mapping result: "${productType}" -> "${result}"`)

  return result
}

function getDealStage(productType: string): string {
  console.log(`Getting deal stage for product type: "${productType}"`)

  // Each pipeline has its own deal stage IDs
  const dealStageMapping: { [key: string]: string } = {
    "tiny-homes": "969993546", // First stage in tiny home pipeline
    "cabin-shells": "979643943", // First stage in cabin shells pipeline
    partials: "979643943", // First stage in partials pipeline (same as cabin shells)
    sheds: "appointmentscheduled", // Default pipeline stage name
    "animal-shelters": "appointmentscheduled", // Default pipeline stage name
  }

  const result = dealStageMapping[productType] || "appointmentscheduled"
  console.log(`Deal stage mapping result: "${productType}" -> "${result}"`)

  return result
}

/**
 * Helper function to get HubSpot deal property names
 * You can use this to find the correct property names in your HubSpot account
 * Call: GET /api/hubspot/deal-properties to see all available properties
 */
async function getHubSpotDealProperties(): Promise<string[]> {
  try {
    const response = await fetch(`${HUBSPOT_API_BASE}/crm/v3/properties/deals`, {
      headers: {
        Authorization: `Bearer ${HUBSPOT_API_KEY}`,
        "Content-Type": "application/json",
      },
    })
    if (response.ok) {
      const data = await response.json()
      return data.results?.map((prop: any) => prop.name) || []
    }
    return []
  } catch (error) {
    console.error("Error fetching HubSpot deal properties:", error)
    return []
  }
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
    const { customer, salesRep, selectedProductType, product, dimensions, pricing, estimateCloseDate, dealFields } = body

    console.log(`Processing HubSpot submission for customer: ${customer.firstName} ${customer.lastName}`)
    console.log(`Sales rep email: ${salesRep.email}`)
    console.log(`Product type received: "${selectedProductType}"`)
    console.log(`Estimate close date: ${estimateCloseDate}`)
    console.log(`Deal fields:`, dealFields)
    console.log(`Pricing object:`, JSON.stringify(pricing, null, 2))

    // Validate required deal fields
    if (
      !dealFields ||
      !dealFields.hasLand ||
      dealFields.hasLand === "" ||
      !dealFields.timeframe ||
      dealFields.timeframe === "" ||
      !dealFields.leadSource ||
      dealFields.leadSource === "" ||
      !dealFields.creditScore ||
      dealFields.creditScore === "" ||
      !dealFields.postalCode ||
      dealFields.postalCode.trim() === ""
    ) {
      return NextResponse.json(
        {
          error: "Missing required deal fields",
          details: "All required deal fields must be provided and not empty: hasLand, timeframe, leadSource, creditScore, postalCode",
        },
        { status: 400 },
      )
    }

    // Get HubSpot owner ID from sales rep email
    const hubspotOwnerId = await getHubSpotOwnerIdByEmail(salesRep.email)

    if (!hubspotOwnerId) {
      console.warn(`Could not find HubSpot owner ID for email: ${salesRep.email}`)
      console.warn("Contact and deal will be created without an owner assigned")
    } else {
      console.log(`Found HubSpot owner ID: ${hubspotOwnerId} for email: ${salesRep.email}`)
    }

    let contactId: string
    let contactCreated = false

    // Step 1: Try to create contact, handle if already exists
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

    console.log("Attempting to create contact in HubSpot:", JSON.stringify(contactData, null, 2))

    // Try to create contact
    const contactResponse = await fetch(`${HUBSPOT_API_BASE}/crm/v3/objects/contacts`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${HUBSPOT_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(contactData),
    })

    if (contactResponse.ok) {
      // Contact created successfully
      const contactResult = await contactResponse.json()
      contactId = contactResult.id
      contactCreated = true
      console.log("HubSpot contact created successfully:", contactId)
    } else if (contactResponse.status === 409) {
      // Contact already exists - extract existing contact ID
      const errorData = await contactResponse.json()
      console.log("Contact already exists, using existing contact:", errorData)

      // Extract contact ID from error message
      const existingIdMatch = errorData.message.match(/Existing ID: (\d+)/)
      if (existingIdMatch) {
        contactId = existingIdMatch[1]
        console.log("Using existing contact ID:", contactId)
      } else {
        // Fallback: search for contact by email
        console.log("Searching for existing contact by email...")
        const searchResponse = await fetch(`${HUBSPOT_API_BASE}/crm/v3/objects/contacts/search`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${HUBSPOT_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            filterGroups: [
              {
                filters: [
                  {
                    propertyName: "email",
                    operator: "EQ",
                    value: customer.email,
                  },
                ],
              },
            ],
          }),
        })

        if (searchResponse.ok) {
          const searchResult = await searchResponse.json()
          if (searchResult.results && searchResult.results.length > 0) {
            contactId = searchResult.results[0].id
            console.log("Found existing contact via search:", contactId)
          } else {
            throw new Error("Contact exists but could not find ID")
          }
        } else {
          throw new Error("Failed to search for existing contact")
        }
      }
    } else {
      // Other error
      const errorText = await contactResponse.text()
      console.error("HubSpot Contact API Error:", errorText)
      return NextResponse.json(
        { error: "Failed to create or find contact in HubSpot", details: errorText },
        { status: contactResponse.status },
      )
    }

    // Step 2: Create Deal in HubSpot
    const productInterest = mapProductTypeToHubSpot(selectedProductType)
    const pipelineId = getPipelineId(selectedProductType)
    const dealStage = getDealStage(selectedProductType)

    console.log(`Product interest mapped to: "${productInterest}"`)
    console.log(`Pipeline ID determined: "${pipelineId}"`)
    console.log(`Deal stage determined: "${dealStage}"`)

    // Create deal name: "{firstname} {lastname} {size} {model} {product_interest}"
    const size = dimensions ? `${dimensions.width}x${dimensions.length}` : ""
    const model = product ? product.name : ""
    const dealName = `${customer.firstName} ${customer.lastName} ${size} ${model} ${productInterest}`.trim()

    // Calculate full deal amount (before down payment)
    // pricing.total already subtracts downPayment, so we need to add it back
    const downPayment = pricing?.downPayment || 0
    const pricingTotal = pricing?.total || 0
    const fullDealAmount = pricingTotal + downPayment
    console.log(`Deal amount calculation: pricing.total=${pricingTotal}, downPayment=${downPayment}, fullDealAmount=${fullDealAmount}`)

    const dealProperties: any = {
      dealname: dealName,
      amount: fullDealAmount,
      dealstage: dealStage,
    }

    // Add close date if provided
    if (estimateCloseDate) {
      // Convert to timestamp (HubSpot expects timestamp in milliseconds)
      const closeDate = new Date(estimateCloseDate)
      dealProperties.closedate = closeDate.getTime()
      console.log(`Setting close date to: ${closeDate.toISOString()} (${closeDate.getTime()})`)
    }

    // Add required deal fields to HubSpot deal properties
    // HubSpot property names from export screenshot provided by HubSpot dev team
    const hubspotPropertyNames = {
      hasLand: "land_owner_", // Enumeration: "Yes" or "No" (with trailing underscore)
      timeframe: "time_to_purchase", // Enumeration: "0-3 months", "4-6 months", "7-12", "13+"
      leadSource: "lead_source", // Enumeration: "Expo", "Call", "Google", etc.
      creditScore: "what_is_your_credit_score", // No trailing underscore
      postalCode: "zip", // String type
    }

    // Helper function to map timeframe values to HubSpot enumeration values
    function mapTimeframeToHubSpot(timeframe: string): string {
      const mapping: { [key: string]: string } = {
        "0-3": "0-3 months",
        "4-6": "4-6 months",
        "7-12": "7-12",
        "13+": "13+",
      }
      return mapping[timeframe] || timeframe
    }

    // Helper function to map lead source values to HubSpot enumeration values
    function mapLeadSourceToHubSpot(leadSource: string): string {
      // Map "Rep Outbound" to "Rep - Out Bound" (HubSpot uses spaces and hyphen)
      if (leadSource === "Rep Outbound") {
        return "Rep - Out Bound"
      }
      return leadSource
    }

    // Helper function to map credit score values to HubSpot enumeration values
    // Note: The API accepts different values than what's shown in the export
    // API allowed values: Bad (300-629), Fair (630-689), Good (690-719), Very Good (740-799), Excellent (720-850)
    function mapCreditScoreToHubSpot(creditScore: string): string {
      // Map our form values to HubSpot API's exact enumeration values
      const mapping: { [key: string]: string } = {
        "Bad 300-579": "Bad (300-629)", // API uses shorter form
        "Fair 580-669": "Fair (630-689)", // API uses shorter form
        "Good 670-739": "Good (690-719)", // API uses shorter form
        "Very Good 740-799": "Very Good (740-799)", // Matches
        "Excellent 800-850": "Excellent (720-850)", // API uses different range
      }
      return mapping[creditScore] || creditScore
    }

    // Track which properties we're attempting to set for logging
    const propertiesToSet: any = {}

    // Add the required deal fields to the deal properties
    if (dealFields.hasLand) {
      // Map "yes"/"no" to "Option 1"/"Option 2" (HubSpot uses Option 1 = Yes, Option 2 = No)
      const landValue = dealFields.hasLand === "yes" ? "Option 1" : "Option 2"
      dealProperties[hubspotPropertyNames.hasLand] = landValue
      propertiesToSet.hasLand = landValue
    }
    if (dealFields.timeframe) {
      const timeframeValue = mapTimeframeToHubSpot(dealFields.timeframe)
      dealProperties[hubspotPropertyNames.timeframe] = timeframeValue
      propertiesToSet.timeframe = timeframeValue
    }
    if (dealFields.leadSource) {
      const leadSourceValue = mapLeadSourceToHubSpot(dealFields.leadSource)
      dealProperties[hubspotPropertyNames.leadSource] = leadSourceValue
      propertiesToSet.leadSource = leadSourceValue
    }
    if (dealFields.creditScore) {
      const creditScoreValue = mapCreditScoreToHubSpot(dealFields.creditScore)
      dealProperties[hubspotPropertyNames.creditScore] = creditScoreValue
      propertiesToSet.creditScore = creditScoreValue
    }
    if (dealFields.postalCode) {
      dealProperties[hubspotPropertyNames.postalCode] = dealFields.postalCode
      propertiesToSet.postalCode = dealFields.postalCode
    }
    
    console.log(`Setting deal properties with mapped values:`, propertiesToSet)

    // Set pipeline - HubSpot uses 'pipeline' property for pipeline ID
    if (pipelineId !== "default") {
      dealProperties.pipeline = pipelineId
      console.log(`Setting pipeline property to: "${pipelineId}"`)
    } else {
      console.log("Using default pipeline (not setting pipeline property)")
    }

    // Set the owner ID if found
    if (hubspotOwnerId) {
      dealProperties.hubspot_owner_id = hubspotOwnerId
      console.log(`Setting deal owner to: ${hubspotOwnerId}`)
    }

    const dealData = {
      properties: dealProperties,
    }

    console.log("Creating deal in HubSpot with properties:", JSON.stringify(dealData, null, 2))

    // Create deal
    const dealResponse = await fetch(`${HUBSPOT_API_BASE}/crm/v3/objects/deals`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${HUBSPOT_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dealData),
    })

    if (!dealResponse.ok) {
      const errorText = await dealResponse.text()
      console.error("HubSpot Deal API Error:", errorText)

      // If still getting pipeline/stage errors, try with just basic properties
      if (errorText.includes("pipeline") || errorText.includes("dealstage") || errorText.includes("INVALID_OPTION")) {
        console.log("Pipeline/stage error detected, retrying with minimal properties...")

        // Calculate full deal amount (before down payment) for retry
        const retryDownPayment = pricing?.downPayment || 0
        const retryFullDealAmount = (pricing?.total || 0) + retryDownPayment

        const minimalDealProperties: any = {
          dealname: dealName,
          amount: retryFullDealAmount,
        }

        // Add required deal fields even in minimal retry
        // Use the same property name mapping and value mapping as above
        const hubspotPropertyNames = {
          hasLand: "land_owner_", // With trailing underscore
          timeframe: "time_to_purchase",
          leadSource: "lead_source",
          creditScore: "what_is_your_credit_score", // No trailing underscore
          postalCode: "zip",
        }

        // Helper functions for value mapping (same as above)
        function mapTimeframeToHubSpot(timeframe: string): string {
          const mapping: { [key: string]: string } = {
            "0-3": "0-3 months",
            "4-6": "4-6 months",
            "7-12": "7-12",
            "13+": "13+",
          }
          return mapping[timeframe] || timeframe
        }

        function mapLeadSourceToHubSpot(leadSource: string): string {
          if (leadSource === "Rep Outbound") {
            return "Rep - Out Bound"
          }
          return leadSource
        }

        function mapCreditScoreToHubSpot(creditScore: string): string {
          // API allowed values: Bad (300-629), Fair (630-689), Good (690-719), Very Good (740-799), Excellent (720-850)
          const mapping: { [key: string]: string } = {
            "Bad 300-579": "Bad (300-629)",
            "Fair 580-669": "Fair (630-689)",
            "Good 670-739": "Good (690-719)",
            "Very Good 740-799": "Very Good (740-799)",
            "Excellent 800-850": "Excellent (720-850)",
          }
          return mapping[creditScore] || creditScore
        }

        if (dealFields.hasLand) {
          minimalDealProperties[hubspotPropertyNames.hasLand] = dealFields.hasLand === "yes" ? "Option 1" : "Option 2"
        }
        if (dealFields.timeframe) {
          minimalDealProperties[hubspotPropertyNames.timeframe] = mapTimeframeToHubSpot(dealFields.timeframe)
        }
        if (dealFields.leadSource) {
          minimalDealProperties[hubspotPropertyNames.leadSource] = mapLeadSourceToHubSpot(dealFields.leadSource)
        }
        if (dealFields.creditScore) {
          minimalDealProperties[hubspotPropertyNames.creditScore] = mapCreditScoreToHubSpot(dealFields.creditScore)
        }
        if (dealFields.postalCode) {
          minimalDealProperties[hubspotPropertyNames.postalCode] = dealFields.postalCode
        }

        // Set the owner ID if found
        if (hubspotOwnerId) {
          minimalDealProperties.hubspot_owner_id = hubspotOwnerId
        }

        const retryDealData = {
          properties: minimalDealProperties,
        }

        console.log("Retrying deal creation with minimal properties:", JSON.stringify(retryDealData, null, 2))

        const retryResponse = await fetch(`${HUBSPOT_API_BASE}/crm/v3/objects/deals`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${HUBSPOT_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(retryDealData),
        })

        if (!retryResponse.ok) {
          const retryErrorText = await retryResponse.text()
          console.error("HubSpot Deal Retry API Error:", retryErrorText)
          return NextResponse.json(
            { error: "Failed to create deal in HubSpot (even with minimal properties)", details: retryErrorText },
            { status: retryResponse.status },
          )
        }

        const dealResult = await retryResponse.json()
        console.log("HubSpot deal created successfully (with minimal properties):", dealResult.id)

        // Continue with association and verification...
        return await handleDealSuccess(
          dealResult,
          contactId,
          dealName,
          pricing,
          pipelineId,
          hubspotOwnerId,
          salesRep,
          contactCreated,
          false, // pipelineSetSuccessfully = false since we couldn't set it initially
        )
      }

      return NextResponse.json(
        { error: "Failed to create deal in HubSpot", details: errorText },
        { status: dealResponse.status },
      )
    }

    const dealResult = await dealResponse.json()
    console.log("HubSpot deal created successfully:", dealResult.id)
    console.log("Deal properties set:", dealResult.properties)

    return await handleDealSuccess(
      dealResult,
      contactId,
      dealName,
      pricing,
      pipelineId,
      hubspotOwnerId,
      salesRep,
      contactCreated,
      true, // pipelineSetSuccessfully = true
    )
  } catch (error) {
    console.error("Error submitting to HubSpot:", error)
    return NextResponse.json(
      { error: "Internal server error", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}

async function handleDealSuccess(
  dealResult: any,
  contactId: string,
  dealName: string,
  pricing: any,
  pipelineId: string,
  hubspotOwnerId: string | null,
  salesRep: any,
  contactCreated: boolean,
  pipelineSetSuccessfully: boolean,
) {
  // Step 3: Associate Deal with Contact
  const associationUrl = `${HUBSPOT_API_BASE}/crm/v3/objects/deals/${dealResult.id}/associations/contact/${contactId}/deal_to_contact`

  console.log("Associating deal with contact:", associationUrl)

  const associationResponse = await fetch(associationUrl, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${HUBSPOT_API_KEY}`,
      "Content-Type": "application/json",
    },
  })

  if (!associationResponse.ok) {
    const errorText = await associationResponse.text()
    console.error("HubSpot Association API Error:", errorText)
    // Don't fail the entire request if association fails
    console.warn("Deal created but association failed - continuing...")
  } else {
    console.log("Deal successfully associated with contact")
  }

  // Step 4: Verify deal was created with correct properties
  const verifyResponse = await fetch(
    `${HUBSPOT_API_BASE}/crm/v3/objects/deals/${dealResult.id}?properties=dealname,amount,pipeline,hubspot_owner_id,dealstage,closedate`,
    {
      headers: {
        Authorization: `Bearer ${HUBSPOT_API_KEY}`,
        "Content-Type": "application/json",
      },
    },
  )

  let verificationData = null
  if (verifyResponse.ok) {
    verificationData = await verifyResponse.json()
    console.log("Deal verification - properties set:", verificationData.properties)
  }

  // Step 5: If pipeline wasn't set initially, try to update it with correct stage
  if (pipelineSetSuccessfully && pipelineId !== "default" && verificationData?.properties?.pipeline !== pipelineId) {
    console.log("Pipeline not set correctly, attempting to update deal with pipeline and stage...")

    const correctStage = getDealStage(
      pipelineId === "660274240" ? "tiny-homes" : pipelineId === "667667756" ? "cabin-shells" : "sheds",
    )

    const updateResponse = await fetch(`${HUBSPOT_API_BASE}/crm/v3/objects/deals/${dealResult.id}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${HUBSPOT_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        properties: {
          pipeline: pipelineId,
          dealstage: correctStage,
        },
      }),
    })

    if (updateResponse.ok) {
      console.log("Successfully updated deal pipeline and stage")
      // Re-verify
      const reverifyResponse = await fetch(
        `${HUBSPOT_API_BASE}/crm/v3/objects/deals/${dealResult.id}?properties=dealname,amount,pipeline,hubspot_owner_id,dealstage,closedate`,
        {
          headers: {
            Authorization: `Bearer ${HUBSPOT_API_KEY}`,
            "Content-Type": "application/json",
          },
        },
      )

      if (reverifyResponse.ok) {
        verificationData = await reverifyResponse.json()
        console.log("Deal re-verification after pipeline update:", verificationData.properties)
      }
    } else {
      const updateErrorText = await updateResponse.text()
      console.error("Failed to update deal pipeline:", updateErrorText)
    }
  }

  // Calculate full deal amount for response
  const responseDownPayment = pricing?.downPayment || 0
  const responseFullDealAmount = (pricing?.total || 0) + responseDownPayment

  return NextResponse.json({
    success: true,
    hubspotContactId: contactId,
    hubspotDealId: dealResult.id,
    dealName: dealName,
    dealAmount: responseFullDealAmount,
    pipelineId: pipelineId,
    pipelineSet: verificationData?.properties?.pipeline === pipelineId,
    ownerAssigned: !!hubspotOwnerId && verificationData?.properties?.hubspot_owner_id === hubspotOwnerId,
    ownerEmail: salesRep.email,
    ownerId: hubspotOwnerId,
    associationSuccess: associationResponse.ok,
    contactCreated: contactCreated,
    verificationData: verificationData?.properties || null,
    message: contactCreated
      ? hubspotOwnerId
        ? "Successfully created contact and deal in HubSpot with owner assigned"
        : "Successfully created contact and deal in HubSpot (no owner found for sales rep email)"
      : hubspotOwnerId
        ? "Contact already existed - created deal and associated with existing contact with owner assigned"
        : "Contact already existed - created deal and associated with existing contact (no owner found for sales rep email)",
  })
}
