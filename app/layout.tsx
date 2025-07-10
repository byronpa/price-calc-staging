import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toaster"
import { AuthProvider } from "@/context/auth-context"
import { QuoteProvider } from "@/context/quote-context"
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
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${oswald.variable} font-stellar`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          <AuthProvider>
            <QuoteProvider>
              {children}
              <Toaster />
            </QuoteProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
