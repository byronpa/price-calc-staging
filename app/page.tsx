import { QuoteProvider } from "@/context/quote-context"
import { WolfValleyCalculator } from "@/components/wolf-valley-calculator"

export default function Home() {
  return (
    <QuoteProvider>
      <div className="min-h-screen bg-gray-50">
        <WolfValleyCalculator />
      </div>
    </QuoteProvider>
  )
}
