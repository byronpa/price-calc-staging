import { ProtectedRoute } from "@/components/auth/protected-route"
import { AuthHeader } from "@/components/auth/auth-header"
import { WolfValleyCalculator } from "@/components/wolf-valley-calculator"

export default function Home() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <AuthHeader />
        <main>
          <WolfValleyCalculator />
        </main>
      </div>
    </ProtectedRoute>
  )
}
