import type React from "react"
import type { Metadata } from "next"
import "./globals.css"
import { Oswald } from "next/font/google"

// Using Oswald as it closely matches STELLAR's condensed, bold characteristics
const oswald = Oswald({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-stellar",
})

export const metadata: Metadata = {
  title: "Wolfvalley Buildings Calc",
  description: "Calculate quote price",
  generator: "Byron P.",
  icons: {
    icon: "/wolf-valley-icon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${oswald.variable} font-stellar`}>{children}</body>
    </html>
  )
}
