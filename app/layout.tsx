import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Wolfvalley Buildings Calc',
  description: 'Calculate quote price',
  generator: 'Byron P.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
