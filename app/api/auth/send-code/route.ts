import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    // Validate email format
    if (!email || typeof email !== "string") {
      return NextResponse.json({ error: "Valid email address is required" }, { status: 400 })
    }

    // Validate email domain - whitelisted domains only
    const allowedDomains = ["@wolfvalleybuildings.com", "@goldmineshedsales.com"]
    const emailLower = email.toLowerCase()
    const isAllowed = allowedDomains.some((domain) => emailLower.endsWith(domain))
    if (!isAllowed) {
      return NextResponse.json(
        {
          error: "Only whitelisted email addresses are allowed",
        },
        { status: 400 },
      )
    }

    // Generate 6-digit verification code
    const code = Math.floor(100000 + Math.random() * 900000).toString()

    // Store in MongoDB
    try {
      const result = await DatabaseService.createVerificationCode(email.toLowerCase(), code, 10)
      console.log("Code stored successfully in MongoDB:", result)
    } catch (dbError) {
      console.error("MongoDB storage failed:", dbError)
      return NextResponse.json({ error: "Failed to store verification code" }, { status: 500 })
    }

    // Send email using SendGrid
    let emailSent = false

    if (process.env.SENDGRID_API_KEY && process.env.SENDGRID_FROM_EMAIL) {
      try {
        const sgMail = await import("@sendgrid/mail")
        sgMail.default.setApiKey(process.env.SENDGRID_API_KEY)

        const msg = {
          to: email,
          from: {
            email: process.env.SENDGRID_FROM_EMAIL,
            name: "Wolf Valley Buildings",
          },
          subject: "Wolf Valley Buildings - Verification Code",
          html: `
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="utf-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>Verification Code</title>
            </head>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
              <div style="background: white; padding: 40px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                <div style="text-align: center; margin-bottom: 30px;">
                  <h1 style="color: #1a365d; margin: 0; font-size: 28px;">Wolf Valley Buildings</h1>
                  <p style="color: #666; margin: 5px 0 0 0;">Quote Calculator Access</p>
                </div>
                
                <div style="text-align: center; margin-bottom: 30px;">
                  <h2 style="color: #1a365d; margin-bottom: 15px;">Verification Code</h2>
                  <p style="font-size: 16px; margin-bottom: 25px; color: #555;">
                    Enter this code to access the quote calculator:
                  </p>
                  
                  <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border: 2px solid #e2e8f0;">
                    <span style="font-size: 36px; font-weight: bold; letter-spacing: 6px; color: #dc2626; font-family: monospace;">
                      ${code}
                    </span>
                  </div>
                  
                  <p style="color: #666; font-size: 14px; margin-top: 20px;">
                    ⏰ This code expires in <strong>10 minutes</strong>
                  </p>
                </div>
                
                <div style="background: #f0f9ff; padding: 20px; border-radius: 8px; border-left: 4px solid #3b82f6;">
                  <p style="margin: 0; font-size: 14px; color: #1e40af;">
                    <strong>Security Note:</strong> If you didn't request this code, please ignore this email. 
                    This code is only valid for Wolf Valley Buildings employees.
                  </p>
                </div>
                
                <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0;">
                  <p style="color: #666; font-size: 12px; margin: 0;">
                    Wolf Valley Buildings<br>
                    3461 FM934, Itasca, TX 76055<br>
                    (682) 233-3085
                  </p>
                </div>
              </div>
            </body>
            </html>
          `,
          text: `Wolf Valley Buildings - Verification Code\n\nYour verification code is: ${code}\n\nThis code will expire in 10 minutes.\n\nIf you didn't request this code, please ignore this email.`,
        }

        await sgMail.default.send(msg)
        emailSent = true
        console.log(`Verification code sent to ${email}`)
      } catch (error: any) {
        console.error("SendGrid error:", error)

        if (error.response) {
          console.error("SendGrid response:", error.response.body)
        }

        console.log(`EMAIL FAILED - Verification code for ${email}: ${code}`)
      }
    }

    // In development or if email failed, log the code
    if (process.env.NODE_ENV === "development" || !emailSent) {
      console.log(`DEVELOPMENT/FALLBACK: Verification code for ${email}: ${code}`)
    }

    // Clean up expired codes periodically
    await DatabaseService.cleanupExpiredCodes()

    return NextResponse.json({
      success: true,
      message: emailSent
        ? "Verification code sent to your email"
        : "Verification code generated (check console in development)",
      ...(process.env.NODE_ENV === "development" && { devCode: code }),
    })
  } catch (error) {
    console.error("Send code error:", error)
    return NextResponse.json(
      {
        error: "Failed to send verification code. Please try again.",
      },
      { status: 500 },
    )
  }
}
