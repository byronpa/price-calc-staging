import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database"
import { cookies } from "next/headers"
import { randomBytes } from "crypto"

export async function POST(request: NextRequest) {
  try {
    const { email, code } = await request.json()

    if (!email || !code) {
      return NextResponse.json({ error: "Email and code are required" }, { status: 400 })
    }

    // Verify the code
    const isValid = await DatabaseService.verifyCode(email.toLowerCase(), code)

    if (!isValid) {
      return NextResponse.json({ error: "Invalid or expired verification code" }, { status: 400 })
    }

    // Create session
    const sessionToken = randomBytes(32).toString("hex")
    await DatabaseService.createSession(email.toLowerCase(), sessionToken, 24)

    // Set session cookie
    const cookieStore = await cookies()
    cookieStore.set("session", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60, // 24 hours
      path: "/",
    })

    return NextResponse.json({
      success: true,
      message: "Authentication successful",
      user: { email: email.toLowerCase() },
    })
  } catch (error) {
    console.error("Verify code error:", error)
    return NextResponse.json({ error: "Failed to verify code" }, { status: 500 })
  }
}
