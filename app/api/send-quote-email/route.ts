import { NextResponse } from "next/server"
import sgMail from "@sendgrid/mail"

if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY)
}

export async function POST(request: Request) {
  if (!process.env.SENDGRID_API_KEY || !process.env.SENDGRID_FROM_EMAIL) {
    console.error("SendGrid API Key or From Email not configured.")
    return NextResponse.json({ error: "Email service is not configured." }, { status: 500 })
  }

  try {
    const { to, subject, html, attachmentBase64, attachmentFilename } = await request.json()

    if (!to || !subject || !html) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const msg: any = {
      to: to,
      from: process.env.SENDGRID_FROM_EMAIL,
      subject: subject,
      html: html,
    }

    // Add attachment if provided
    if (attachmentBase64 && attachmentFilename) {
      const base64Content = attachmentBase64.includes("base64,")
        ? attachmentBase64.split("base64,")[1]
        : attachmentBase64

      msg.attachments = [
        {
          content: base64Content,
          filename: attachmentFilename,
          type: "application/pdf",
          disposition: "attachment",
        },
      ]
    }

    await sgMail.send(msg)
    console.log("Email sent successfully to:", to)

    return NextResponse.json({ message: "Email sent successfully" })
  } catch (error: any) {
    console.error("SendGrid error:", error)
    if (error.response) {
      console.error("SendGrid response:", error.response.body)
    }
    return NextResponse.json({ error: "Failed to send email." }, { status: 500 })
  }
}
